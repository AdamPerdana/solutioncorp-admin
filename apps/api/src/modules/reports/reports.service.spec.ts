import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import {
  payableBucket,
  period,
  receivableBucket,
  ReportsService,
} from "./reports.service.js";

describe("ReportsService", () => {
  let service: ReportsService;

  const prismaMock = {
    salesInvoiceItem: { findMany: vi.fn() },
    expense: { findMany: vi.fn() },
    salesInvoice: { findMany: vi.fn() },
    purchaseOrder: { findMany: vi.fn() },
    product: { findMany: vi.fn() },
  };

  function item(changes: Record<string, unknown>) {
    return {
      productId: 1,
      sku: "PRD-001",
      productName: "Produk 1",
      qty: 10,
      subtotal: 100_000,
      costPrice: 6_000,
      salesInvoice: {
        channel: "POS",
        customerId: 1,
        customerName: "Customer A",
      },
      ...changes,
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T03:00:00Z"));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(ReportsService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("periode kosong = awal bulan sampai hari ini", () => {
    expect(period({})).toEqual({
      from: new Date("2026-12-01"),
      to: new Date("2026-12-18"),
    });
    expect(() => period({ from: "2026-12-10", to: "2026-12-01" })).toThrow(
      BadRequestException,
    );
  });

  it("laba rugi: pendapatan per channel - HPP - biaya", async () => {
    prismaMock.salesInvoiceItem.findMany.mockResolvedValue([
      item({}),
      item({
        qty: 5,
        subtotal: 40_000,
        costPrice: 5_000,
        salesInvoice: {
          channel: "MARKETPLACE",
          customerId: null,
          customerName: "Marketplace",
        },
      }),
    ]);
    prismaMock.expense.findMany.mockResolvedValue([
      { amount: 20_000, category: { name: "Sewa" } },
      { amount: 5_000, category: { name: "Packing" } },
      { amount: 10_000, category: { name: "Sewa" } },
    ]);

    const result = await service.profitLoss({});

    expect(result.revenue).toEqual({
      pos: 100_000,
      marketplace: 40_000,
      total: 140_000,
    });
    expect(result.cogs).toEqual({
      pos: 60_000,
      marketplace: 25_000,
      total: 85_000,
    });
    expect(result.grossProfit).toBe(55_000);
    expect(result.expenses).toEqual({
      byCategory: [
        { name: "Sewa", total: 30_000 },
        { name: "Packing", total: 5_000 },
      ],
      total: 35_000,
    });
    expect(result.netProfit).toBe(20_000);

    const { where } = prismaMock.salesInvoiceItem.findMany.mock.calls[0][0];
    expect(where.salesInvoice).toMatchObject({
      status: "FINAL",
      voidedAt: null,
    });
  });

  it("penjualan per customer, urut pendapatan terbesar", async () => {
    prismaMock.salesInvoiceItem.findMany.mockResolvedValue([
      item({}),
      item({ subtotal: 30_000, qty: 3 }),
      item({
        subtotal: 500_000,
        qty: 50,
        salesInvoice: {
          channel: "POS",
          customerId: 2,
          customerName: "Customer B",
        },
      }),
    ]);

    const result = await service.sales({ groupBy: "customer" });

    expect(result.rows.map((row) => [row.name, row.qty, row.revenue])).toEqual([
      ["Customer B", 50, 500_000],
      ["Customer A", 13, 130_000],
    ]);
    expect(result.total.revenue).toBe(630_000);
  });

  it("bucket umur piutang & hutang", () => {
    expect([0, -3, 1, 30, 31, 60, 61, 90, 91].map(receivableBucket)).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3, 4,
    ]);
    expect([0, 30, 31, 60, 61, 90, 91].map(payableBucket)).toEqual([
      0, 0, 1, 1, 2, 2, 3,
    ]);
  });

  it("umur piutang dari jatuh tempo, dikelompokkan per customer", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      {
        customerName: "Customer A",
        dueDate: new Date("2026-12-20"),
        total: 100,
      },
      {
        customerName: "Customer A",
        dueDate: new Date("2026-11-01"),
        total: 50,
      },
    ]);
    prismaMock.purchaseOrder.findMany.mockResolvedValue([]);

    const { receivables } = await service.aging();

    expect(receivables.rows).toEqual([
      { name: "Customer A", buckets: [100, 0, 50, 0, 0], total: 150 },
    ]);
    expect(receivables.total).toBe(150);
  });

  it("nilai persediaan = stok x harga modal", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      { sku: "A", name: "A", stock: 10, costPrice: 1_000, isActive: true },
      { sku: "B", name: "B", stock: 2, costPrice: 50_000, isActive: true },
    ]);

    const result = await service.inventoryValue();

    expect(result.rows.map((row) => row.sku)).toEqual(["B", "A"]);
    expect(result.totalValue).toBe(110_000);
    expect(result.totalStock).toBe(12);
  });
});
