import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { OpeningBalancesService } from "./opening-balances.service.js";

describe("OpeningBalancesService", () => {
  let service: OpeningBalancesService;

  const prismaMock = {
    customer: { findUnique: vi.fn() },
    supplier: { findUnique: vi.fn() },
    salesInvoice: { findMany: vi.fn(), create: vi.fn() },
    purchaseOrder: { findMany: vi.fn(), create: vi.fn() },
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T03:00:00Z"));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpeningBalancesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(OpeningBalancesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("piutang awal jadi nota tempo tanpa item, nomor dari sistem lama", async () => {
    prismaMock.customer.findUnique.mockResolvedValue({
      id: 1,
      name: "Customer B",
      phone: "0800000002",
    });

    await service.createReceivable(
      {
        customerId: 1,
        number: " INV-0921 ",
        date: "2026-11-10",
        dueDate: "2026-12-10",
        amount: 1_500_000,
      },
      7,
    );

    const { data } = prismaMock.salesInvoice.create.mock.calls[0][0];
    expect(data).toMatchObject({
      number: "INV-0921",
      status: "FINAL",
      isOpening: true,
      paymentMethod: "TEMPO",
      termDays: 30,
      total: 1_500_000,
      createdById: 7,
    });
    expect(data.items).toBeUndefined();
  });

  it("jatuh tempo sebelum tanggal nota ditolak", async () => {
    await expect(
      service.createReceivable(
        {
          customerId: 1,
          number: "X",
          date: "2026-12-10",
          dueDate: "2026-12-01",
          amount: 1,
        },
        1,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it("hutang awal jadi PO tempo tanpa item", async () => {
    prismaMock.supplier.findUnique.mockResolvedValue({
      id: 3,
      name: "Supplier A",
    });

    await service.createPayable(
      { supplierId: 3, number: "PO-77", date: "2026-11-20", amount: 800_000 },
      1,
    );

    const { data } = prismaMock.purchaseOrder.create.mock.calls[0][0];
    expect(data).toMatchObject({
      number: "PO-77",
      supplierName: "Supplier A",
      paymentMethod: "TEMPO",
      isOpening: true,
      total: 800_000,
    });
  });

  it("tanggal masa depan ditolak", async () => {
    await expect(
      service.createPayable(
        { supplierId: 3, number: "PO-1", date: "2026-12-19", amount: 1 },
        1,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
