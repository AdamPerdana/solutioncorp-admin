import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ReportsService } from "../reports/reports.service.js";
import { DashboardService, previousPeriod } from "./dashboard.service.js";

describe("DashboardService", () => {
  let service: DashboardService;

  const prismaMock = {
    salesInvoiceItem: { findMany: vi.fn() },
    salesInvoice: { count: vi.fn(), aggregate: vi.fn() },
    product: { findMany: vi.fn() },
    marketplaceCartLine: { aggregate: vi.fn() },
  };
  const reportsMock = { profitLoss: vi.fn(), sales: vi.fn() };

  function item(date: string, channel: string, subtotal: number, id = 1) {
    return {
      salesInvoiceId: id,
      qty: 2,
      subtotal,
      costPrice: 100,
      salesInvoice: { channel, date: new Date(date) },
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T03:00:00Z"));
    reportsMock.profitLoss.mockResolvedValue({
      revenue: { total: 1000 },
      grossProfit: 400,
      expenses: { total: 100 },
      netProfit: 300,
    });
    reportsMock.sales.mockResolvedValue({ rows: [] });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: ReportsService, useValue: reportsMock },
      ],
    }).compile();

    service = module.get(DashboardService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("bulan berjalan dibanding tanggal yang sama bulan lalu", () => {
    const prev = previousPeriod(new Date("2026-12-01"), new Date("2026-12-18"));
    expect(prev).toEqual({
      from: new Date("2026-11-01"),
      to: new Date("2026-11-18"),
    });
  });

  it("31 Maret dibanding akhir Februari, bukan lewat bulan", () => {
    const prev = previousPeriod(new Date("2027-03-01"), new Date("2027-03-31"));
    expect(prev.to).toEqual(new Date("2027-02-28"));
  });

  it("rentang lain dibanding rentang sepanjang itu tepat sebelumnya", () => {
    const prev = previousPeriod(new Date("2026-12-12"), new Date("2026-12-18"));
    expect(prev).toEqual({
      from: new Date("2026-12-05"),
      to: new Date("2026-12-11"),
    });
  });

  it("hari ini: grafik tetap 7 hari, dipisah POS & marketplace", async () => {
    prismaMock.salesInvoiceItem.findMany.mockResolvedValue([
      item("2026-12-18", "POS", 500, 1),
      item("2026-12-18", "MARKETPLACE", 200, 2),
      item("2026-12-15", "POS", 300, 3),
    ]);

    const result = await service.overview({
      from: "2026-12-18",
      to: "2026-12-18",
    });

    expect(result.series.unit).toBe("day");
    expect(result.series.points).toHaveLength(7);
    expect(result.series.points.at(-1)).toEqual({
      key: "2026-12-18",
      pos: 500,
      marketplace: 200,
    });
    expect(result.channels[0]).toMatchObject({ channel: "POS", count: 2 });
  });

  it("setahun: grafik per bulan", async () => {
    prismaMock.salesInvoiceItem.findMany.mockResolvedValue([
      item("2026-03-10", "POS", 500),
      item("2026-03-20", "POS", 100),
    ]);

    const result = await service.overview({
      from: "2026-01-01",
      to: "2026-12-18",
    });

    expect(result.series.unit).toBe("month");
    expect(result.series.points).toHaveLength(12);
    expect(result.series.points[2]).toEqual({
      key: "2026-03",
      pos: 600,
      marketplace: 0,
    });
  });

  it("top pelanggan tanpa rekap marketplace", async () => {
    prismaMock.salesInvoiceItem.findMany.mockResolvedValue([]);
    reportsMock.sales.mockImplementation(({ groupBy }) =>
      Promise.resolve({
        rows:
          groupBy === "customer"
            ? [
                {
                  key: "name:Marketplace",
                  name: "Marketplace",
                  detail: null,
                  qty: 9,
                  revenue: 900,
                  grossProfit: 1,
                },
                {
                  key: "id:1",
                  name: "Customer A",
                  detail: null,
                  qty: 1,
                  revenue: 100,
                  grossProfit: 1,
                },
              ]
            : [],
      }),
    );

    const result = await service.overview({});

    expect(result.topCustomers.map((row) => row.name)).toEqual(["Customer A"]);
  });

  it("tugas: stok menipis cuma yang di bawah minimum", async () => {
    prismaMock.salesInvoice.count
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2);
    prismaMock.salesInvoice.aggregate.mockResolvedValue({
      _count: 3,
      _sum: { total: 1_950_000 },
    });
    prismaMock.product.findMany.mockResolvedValue([
      { id: 1, sku: "A", name: "A", stock: 4, minStock: 20 },
      { id: 2, sku: "B", name: "B", stock: 20, minStock: 20 },
    ]);
    prismaMock.marketplaceCartLine.aggregate.mockResolvedValue({
      _sum: { qty: 17 },
    });

    const result = await service.tasks();

    expect(result).toEqual({
      lateDeliveries: 1,
      todayDeliveries: 2,
      dueReceivables: { count: 3, total: 1_950_000 },
      lowStock: [{ id: 1, sku: "A", name: "A", stock: 4, minStock: 20 }],
      marketplaceCartQty: 17,
    });
  });
});
