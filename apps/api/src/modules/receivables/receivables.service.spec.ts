import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ReceivablesService } from "./receivables.service.js";

describe("ReceivablesService", () => {
  let service: ReceivablesService;

  const prismaMock = {
    salesInvoice: { findMany: vi.fn() },
  };

  // bikin 1 invoice palsu, cukup isi yang beda
  function invoice(changes: Record<string, unknown>) {
    return {
      id: 1,
      number: "INV/20261201/100000",
      publicToken: "token",
      date: new Date("2026-12-01"),
      dueDate: new Date("2026-12-16"),
      paymentMethod: "TEMPO",
      termDays: 14,
      total: 100_000,
      customerId: 1,
      customerName: "Customer A",
      customerPhone: "0800000001",
      customer: { phone: "0800000001" },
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
        ReceivablesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(ReceivablesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("cuma ambil invoice terkirim, belum lunas, ga batal", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([]);

    await service.findAll("all");

    const { where } = prismaMock.salesInvoice.findMany.mock.calls[0][0];
    expect(where).toEqual({ status: "FINAL", paidAt: null, voidedAt: null });
  });

  it("hitung jatuh tempo & telat per invoice", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      invoice({ id: 1, dueDate: new Date("2026-12-12") }),
      invoice({ id: 2, dueDate: new Date("2026-12-16") }),
      invoice({ id: 3, dueDate: new Date("2026-12-24") }),
    ]);

    const { customers } = await service.findAll("all");
    const [late, today, later] = customers[0].invoices;

    expect(late).toMatchObject({ isDue: true, daysOverdue: 4 });
    expect(today).toMatchObject({ isDue: true, daysOverdue: 0 });
    expect(later).toMatchObject({ isDue: false, daysOverdue: 0 });
  });

  it("kelompok per customer: yang telat di atas, lalu total terbesar", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      invoice({ id: 1, customerId: 1, customerName: "A", total: 900_000 }),
      invoice({
        id: 2,
        customerId: 2,
        customerName: "B",
        total: 100_000,
        dueDate: new Date("2026-12-10"),
      }),
      invoice({ id: 3, customerId: 3, customerName: "C", total: 500_000 }),
      invoice({ id: 4, customerId: 1, customerName: "A", total: 50_000 }),
    ]);

    const { customers, summary } = await service.findAll("all");

    expect(customers.map((c) => c.customerName)).toEqual(["B", "A", "C"]);
    expect(customers[1]).toMatchObject({ total: 950_000, overdueTotal: 0 });
    expect(customers[1].invoices).toHaveLength(2);
    expect(summary).toEqual({
      total: 1_550_000,
      overdueTotal: 100_000,
      customerCount: 3,
      invoiceCount: 4,
      overdueCount: 1,
    });
  });

  it("filter cuma ngaruh ke daftar, ringkasan tetap semua", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      invoice({ id: 1, paymentMethod: "TEMPO" }),
      invoice({ id: 2, paymentMethod: "TUNAI", termDays: 0, customerId: 2 }),
    ]);

    const { customers, summary } = await service.findAll("cod");

    expect(customers).toHaveLength(1);
    expect(customers[0].invoices[0].id).toBe(2);
    expect(summary.invoiceCount).toBe(2);
  });

  it("telepon pakai data customer terbaru, kalau ga ada pakai salinan nota", async () => {
    prismaMock.salesInvoice.findMany.mockResolvedValue([
      invoice({ id: 1, customerId: 1, customer: { phone: "0811111111" } }),
      invoice({
        id: 2,
        customerId: null,
        customerName: "Marketplace",
        customerPhone: null,
        customer: null,
      }),
    ]);

    const { customers } = await service.findAll("all");

    expect(customers.find((c) => c.customerId === 1)?.phone).toBe("0811111111");
    expect(customers.find((c) => c.customerId === null)?.phone).toBeNull();
  });
});
