import { BadRequestException, ConflictException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { PayablesService } from "./payables.service.js";

describe("PayablesService", () => {
  let service: PayablesService;

  const prismaMock = {
    purchaseOrder: { findMany: vi.fn(), updateMany: vi.fn() },
  };

  // bikin 1 PO palsu, cukup isi yang beda
  function order(changes: Record<string, unknown>) {
    return {
      id: 1,
      number: "PO/20261201/100000",
      date: new Date("2026-12-01"),
      total: 1_000_000,
      isDropship: false,
      paymentQueuedAt: null,
      supplierId: 1,
      supplierName: "Supplier A",
      supplier: { bankAccount: "Bank Contoh 000000" },
      salesInvoice: null,
      ...changes,
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    // 17 Des 2026 10:00 WIB
    vi.setSystemTime(new Date("2026-12-17T03:00:00Z"));
    prismaMock.purchaseOrder.updateMany.mockResolvedValue({ count: 0 });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayablesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(PayablesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("findAll", () => {
    it("kelompok per supplier, PO paling lama di atas, hitung umur", async () => {
      prismaMock.purchaseOrder.findMany.mockResolvedValue([
        order({ id: 1, supplierId: 1, date: new Date("2026-12-14") }),
        order({
          id: 2,
          supplierId: 2,
          supplierName: "Supplier B",
          date: new Date("2026-11-12"),
          total: 1_800_000,
        }),
        order({
          id: 3,
          supplierId: 1,
          date: new Date("2026-12-10"),
          isDropship: true,
          salesInvoice: { customerName: "Customer B" },
          paymentQueuedAt: new Date(),
        }),
      ]);

      const { suppliers, summary } = await service.findAll();

      expect(suppliers.map((s) => s.supplierName)).toEqual([
        "Supplier B",
        "Supplier A",
      ]);
      expect(suppliers[0]).toMatchObject({ oldestAgeDays: 35 });
      expect(suppliers[1].orders[1]).toMatchObject({
        ageDays: 7,
        dropshipCustomerName: "Customer B",
      });
      expect(summary).toEqual({
        total: 3_800_000,
        supplierCount: 2,
        orderCount: 3,
        queuedTotal: 1_000_000,
        queuedCount: 1,
        oldTotal: 1_800_000,
        oldCount: 1,
      });
    });
  });

  describe("process / unprocess", () => {
    it("proses PO yang belum diproses", async () => {
      prismaMock.purchaseOrder.findMany.mockResolvedValue([
        order({ id: 1 }),
        order({ id: 2 }),
      ]);
      prismaMock.purchaseOrder.updateMany.mockResolvedValue({ count: 2 });

      const result = await service.process([1, 2]);

      expect(result).toEqual({ count: 2 });
      const { data } = prismaMock.purchaseOrder.updateMany.mock.calls[0][0];
      expect(data.paymentQueuedAt).toEqual(new Date("2026-12-17T03:00:00Z"));
    });

    it("tolak semua kalau ada 1 PO yang ga memenuhi syarat", async () => {
      // minta 2, yang lolos syarat cuma 1
      prismaMock.purchaseOrder.findMany.mockResolvedValue([order({ id: 1 })]);

      await expect(service.process([1, 2])).rejects.toThrow(ConflictException);
      await expect(service.unprocess([1, 2])).rejects.toThrow(
        ConflictException,
      );
      expect(prismaMock.purchaseOrder.updateMany).not.toHaveBeenCalled();
    });

    it("batal proses → paymentQueuedAt dikosongkan", async () => {
      prismaMock.purchaseOrder.findMany.mockResolvedValue([order({ id: 1 })]);

      await service.unprocess([1]);

      const { data } = prismaMock.purchaseOrder.updateMany.mock.calls[0][0];
      expect(data).toEqual({ paymentQueuedAt: null });
    });
  });

  describe("pay", () => {
    beforeEach(() => {
      prismaMock.purchaseOrder.findMany.mockResolvedValue([
        order({ id: 1, date: new Date("2026-12-01") }),
        order({
          id: 2,
          number: "PO/20261210/140000",
          date: new Date("2026-12-10"),
        }),
      ]);
    });

    it("tanpa tanggal: lunas sekarang, semua sekaligus", async () => {
      await service.pay({ ids: [1, 2] });

      const { where, data } =
        prismaMock.purchaseOrder.updateMany.mock.calls[0][0];
      expect(where.id).toEqual({ in: [1, 2] });
      expect(data.paidAt).toEqual(new Date("2026-12-17T03:00:00Z"));
    });

    it("tanggal mundur: lunas di tanggal itu", async () => {
      await service.pay({ ids: [1, 2], date: "2026-12-15" });

      const { data } = prismaMock.purchaseOrder.updateMany.mock.calls[0][0];
      expect(data.paidAt).toEqual(new Date("2026-12-15"));
    });

    it("tolak tanggal masa depan / sebelum tanggal PO", async () => {
      await expect(
        service.pay({ ids: [1, 2], date: "2026-12-18" }),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.pay({ ids: [1, 2], date: "2026-12-05" }),
      ).rejects.toThrow("sebelum tanggal PO/20261210/140000");
      expect(prismaMock.purchaseOrder.updateMany).not.toHaveBeenCalled();
    });
  });
});
