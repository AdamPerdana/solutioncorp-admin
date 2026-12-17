import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { DeliveriesService } from "./deliveries.service.js";

describe("DeliveriesService", () => {
  let service: DeliveriesService;

  const prismaMock = {
    salesInvoice: { findMany: vi.fn(), count: vi.fn() },
  };

  // bikin 1 pesanan palsu, cukup isi yang beda
  function order(changes: Record<string, unknown>) {
    return {
      id: 1,
      date: new Date("2026-12-16"),
      customerId: 1,
      customerName: "Customer A",
      shippingAddress: null,
      customer: { address: "Jakarta" },
      paymentMethod: "TUNAI",
      termDays: 0,
      paidAt: null,
      total: 100_000,
      items: [{ sku: "PRD-001", productName: "Produk 1", qty: 5 }],
      ...changes,
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    // 16 Des 2026 10:00 WIB
    vi.setSystemTime(new Date("2026-12-16T03:00:00Z"));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveriesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(DeliveriesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("cuma ambil pesanan kirim nanti yang belum batal", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([]);

    await service.findAll();

    const { where } = prismaMock.salesInvoice.findMany.mock.calls[0][0];
    expect(where).toEqual({ status: "SCHEDULED", voidedAt: null });
  });

  it("kelompokkan telat / hari ini / besok / nanti", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      order({ id: 1, date: new Date("2026-12-14") }),
      order({ id: 2, date: new Date("2026-12-16") }),
      order({ id: 3, date: new Date("2026-12-17") }),
      order({ id: 4, date: new Date("2026-12-22") }),
    ]);

    const { summary, orders } = await service.findAll();

    expect(orders.map((o) => [o.group, o.daysLate])).toEqual([
      ["overdue", 2],
      ["today", 0],
      ["tomorrow", 0],
      ["later", 0],
    ]);
    expect(summary).toEqual({ overdue: 1, today: 1, tomorrow: 1, later: 1 });
  });

  it("alamat customer ikut dikirim untuk pesanan tanpa alamat kirim", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      order({ id: 1 }),
      order({ id: 2, customerId: null, customer: null }),
    ]);

    const { orders } = await service.findAll();

    expect(orders.map((o) => o.customerAddress)).toEqual(["Jakarta", null]);
  });

  it("isPaid dari paidAt", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      order({ id: 1, paidAt: new Date("2026-12-15T05:00:00Z") }),
      order({ id: 2 }),
    ]);

    const { orders } = await service.findAll();

    expect(orders.map((o) => o.isPaid)).toEqual([true, false]);
  });

  it("count: telat sebelum hari ini, hari ini sampai sebelum besok", async () => {
    prismaMock.salesInvoice.count
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(3);

    const result = await service.count();

    expect(result).toEqual({ overdue: 2, today: 3 });
    const [late, today] = prismaMock.salesInvoice.count.mock.calls;
    expect(late[0].where).toEqual({
      status: "SCHEDULED",
      voidedAt: null,
      date: { lt: new Date("2026-12-16") },
    });
    expect(today[0].where).toEqual({
      status: "SCHEDULED",
      voidedAt: null,
      date: { gte: new Date("2026-12-16"), lt: new Date("2026-12-17") },
    });
  });
});
