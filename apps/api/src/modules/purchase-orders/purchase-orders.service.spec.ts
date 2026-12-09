import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { PurchaseOrdersService } from "./purchase-orders.service.js";

describe("PurchaseOrdersService", () => {
  let service: PurchaseOrdersService;

  const prismaMock = {
    supplier: { findUnique: vi.fn() },
    product: { findMany: vi.fn(), update: vi.fn() },
    purchaseOrder: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    stockMovement: { create: vi.fn() },
    $transaction: vi.fn(),
  };

  const duplicateNumberError = () =>
    new Prisma.PrismaClientKnownRequestError("duplikat", {
      code: "P2002",
      clientVersion: "7",
    });

  // reset mock, transaction palsu langsung jalanin callback pake prismaMock
  beforeEach(async () => {
    vi.resetAllMocks();
    prismaMock.$transaction.mockImplementation(
      (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PurchaseOrdersService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(PurchaseOrdersService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // findAll: where, urutan terbaru, filter status dari paidAt & voidedAt
  describe("findAll", () => {
    beforeEach(() => {
      prismaMock.purchaseOrder.findMany.mockResolvedValue([]);
      prismaMock.purchaseOrder.count.mockResolvedValue(0);
    });

    it("tanpa filter: terbaru di atas, halaman 1", async () => {
      const result = await service.findAll({ page: 1, limit: 20 });

      expect(prismaMock.purchaseOrder.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: "desc" },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 20 });
    });

    it("search: cari di nomor PO atau nama supplier", async () => {
      await service.findAll({ search: "abc", page: 1, limit: 20 });

      expect(prismaMock.purchaseOrder.count).toHaveBeenCalledWith({
        where: {
          OR: [
            { number: { contains: "abc" } },
            { supplierName: { contains: "abc" } },
          ],
        },
      });
    });

    it("status paid: sudah lunas dan tidak batal", async () => {
      await service.findAll({ status: "paid", page: 1, limit: 20 });

      expect(prismaMock.purchaseOrder.count).toHaveBeenCalledWith({
        where: { paidAt: { not: null }, voidedAt: null },
      });
    });

    it("status unpaid: belum lunas dan tidak batal", async () => {
      await service.findAll({ status: "unpaid", page: 1, limit: 20 });

      expect(prismaMock.purchaseOrder.count).toHaveBeenCalledWith({
        where: { paidAt: null, voidedAt: null },
      });
    });

    it("status void: cuma yang batal", async () => {
      await service.findAll({ status: "void", page: 1, limit: 20 });

      expect(prismaMock.purchaseOrder.count).toHaveBeenCalledWith({
        where: { voidedAt: { not: null } },
      });
    });
  });

  // findOne: ada → dibalikin, ga ada → 404
  describe("findOne", () => {
    it("balikin PO kalau ada", async () => {
      const purchaseOrder = { id: 45, number: "PO/20261209/153112" };
      prismaMock.purchaseOrder.findUnique.mockResolvedValue(purchaseOrder);

      const result = await service.findOne(45);

      expect(result).toEqual(purchaseOrder);
    });

    it("lempar NotFoundException kalau ga ada", async () => {
      prismaMock.purchaseOrder.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  // create: jam dibekukan biar nomor PO bisa dicek
  describe("create", () => {
    const supplier = { id: 1, name: "Supplier A", isActive: true };
    const products = [
      { id: 1, name: "Produk A", isActive: true },
      { id: 2, name: "Produk B", isActive: true },
    ];
    const dto = {
      supplierId: 1,
      date: "2026-12-09",
      paymentMethod: "TEMPO" as const,
      items: [
        { productId: 1, qty: 10, price: 30000 },
        { productId: 2, qty: 5, price: 40000 },
      ],
    };

    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-09T08:31:12Z"));

      prismaMock.supplier.findUnique.mockResolvedValue(supplier);
      prismaMock.product.findMany.mockResolvedValue(products);
      prismaMock.purchaseOrder.create.mockResolvedValue({ id: 45 });
      prismaMock.product.update.mockResolvedValue({ stock: 20 });
      prismaMock.purchaseOrder.findUnique.mockResolvedValue({ id: 45 });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("lempar NotFoundException kalau supplier ga ada", async () => {
      prismaMock.supplier.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, 7)).rejects.toThrow(NotFoundException);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("lempar BadRequestException kalau supplier nonaktif", async () => {
      prismaMock.supplier.findUnique.mockResolvedValue({
        ...supplier,
        isActive: false,
      });

      await expect(service.create(dto, 7)).rejects.toThrow(BadRequestException);
    });

    it("lempar NotFoundException kalau ada produk yang ga ada", async () => {
      prismaMock.product.findMany.mockResolvedValue([products[0]]);

      await expect(service.create(dto, 7)).rejects.toThrow(NotFoundException);
    });

    it("lempar BadRequestException kalau ada produk nonaktif", async () => {
      prismaMock.product.findMany.mockResolvedValue([
        products[0],
        { ...products[1], isActive: false },
      ]);

      await expect(service.create(dto, 7)).rejects.toThrow(
        "Produk Produk B nonaktif",
      );
    });

    it("TEMPO: simpan PO + item, stok nambah, catat mutasi PURCHASE", async () => {
      prismaMock.product.update
        .mockResolvedValueOnce({ stock: 20 })
        .mockResolvedValueOnce({ stock: 15 });

      const result = await service.create(dto, 7);

      expect(prismaMock.purchaseOrder.create).toHaveBeenCalledWith({
        data: {
          number: "PO/20261209/153112",
          supplierId: 1,
          supplierName: "Supplier A",
          date: new Date("2026-12-09"),
          paymentMethod: "TEMPO",
          paidAt: null,
          total: 500000,
          createdById: 7,
          items: {
            create: [
              {
                productId: 1,
                productName: "Produk A",
                qty: 10,
                price: 30000,
                subtotal: 300000,
              },
              {
                productId: 2,
                productName: "Produk B",
                qty: 5,
                price: 40000,
                subtotal: 200000,
              },
            ],
          },
        },
      });

      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: { increment: 10 } },
      });
      expect(prismaMock.stockMovement.create).toHaveBeenCalledWith({
        data: {
          productId: 2,
          type: "PURCHASE",
          qty: 5,
          stockAfter: 15,
          purchaseOrderId: 45,
          createdById: 7,
        },
      });
      expect(result).toEqual({ id: 45 });
    });

    it("TUNAI: paidAt langsung diisi jam sekarang", async () => {
      await service.create({ ...dto, paymentMethod: "TUNAI" }, 7);

      expect(prismaMock.purchaseOrder.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          paymentMethod: "TUNAI",
          paidAt: new Date("2026-12-09T08:31:12Z"),
        }),
      });
    });

    it("nomor bentrok: coba lagi dengan +1 detik", async () => {
      prismaMock.purchaseOrder.create
        .mockRejectedValueOnce(duplicateNumberError())
        .mockResolvedValueOnce({ id: 45 });

      await service.create(dto, 7);

      expect(prismaMock.purchaseOrder.create).toHaveBeenCalledTimes(2);
      expect(prismaMock.purchaseOrder.create.mock.calls[1][0].data.number).toBe(
        "PO/20261209/153113",
      );
    });

    it("bentrok 3x: lempar ConflictException", async () => {
      prismaMock.purchaseOrder.create.mockRejectedValue(duplicateNumberError());

      await expect(service.create(dto, 7)).rejects.toThrow(ConflictException);
      expect(prismaMock.purchaseOrder.create).toHaveBeenCalledTimes(3);
    });
  });

  // void: stok ditarik lagi, ditolak kalau udah batal / stok ga cukup
  describe("void", () => {
    const existing = {
      id: 45,
      number: "PO/20261209/153112",
      voidedAt: null,
      items: [
        { productId: 1, productName: "Produk A", qty: 10 },
        { productId: 2, productName: "Produk B", qty: 5 },
      ],
    };

    it("lempar NotFoundException kalau PO ga ada", async () => {
      prismaMock.purchaseOrder.findUnique.mockResolvedValue(null);

      await expect(service.void(99, "salah input", 7)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("lempar ConflictException kalau PO udah batal", async () => {
      prismaMock.purchaseOrder.findUnique.mockResolvedValue({
        ...existing,
        voidedAt: new Date(),
      });

      await expect(service.void(45, "salah input", 7)).rejects.toThrow(
        "PO sudah dibatalkan",
      );
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("berhasil: stok dikurangi, catat mutasi VOID, PO ditandai batal", async () => {
      prismaMock.purchaseOrder.findUnique.mockResolvedValue(existing);
      prismaMock.product.update
        .mockResolvedValueOnce({ stock: 0 })
        .mockResolvedValueOnce({ stock: 3 });

      await service.void(45, "salah input", 7);

      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: { decrement: 10 } },
      });
      expect(prismaMock.stockMovement.create).toHaveBeenCalledWith({
        data: {
          productId: 1,
          type: "VOID",
          qty: -10,
          stockAfter: 0,
          purchaseOrderId: 45,
          note: "Batal PO/20261209/153112",
          createdById: 7,
        },
      });
      expect(prismaMock.purchaseOrder.update).toHaveBeenCalledWith({
        where: { id: 45 },
        data: { voidedAt: expect.any(Date), voidReason: "salah input" },
      });
    });

    it("stok jadi minus: ditolak, PO ga ditandai batal", async () => {
      prismaMock.purchaseOrder.findUnique.mockResolvedValue(existing);
      prismaMock.product.update.mockResolvedValueOnce({ stock: -2 });

      await expect(service.void(45, "salah input", 7)).rejects.toThrow(
        "Stok Produk A tidak cukup untuk membatalkan PO",
      );
      expect(prismaMock.stockMovement.create).not.toHaveBeenCalled();
      expect(prismaMock.purchaseOrder.update).not.toHaveBeenCalled();
    });
  });
});
