import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { StockMovementsService } from "./stock-movements.service.js";

describe("StockMovementsService", () => {
  let service: StockMovementsService;

  const prismaMock = {
    product: { findUnique: vi.fn(), update: vi.fn() },
    stockMovement: { findMany: vi.fn(), count: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  };

  const product = { id: 1, sku: "PRD-001", name: "Produk A", stock: 20 };

  // reset mock, transaction palsu langsung jalanin callback pake prismaMock
  beforeEach(async () => {
    vi.resetAllMocks();
    prismaMock.$transaction.mockImplementation(
      (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockMovementsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(StockMovementsService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // kartu stok: 404, filter & urutan, bentuk hasil
  describe("findByProduct", () => {
    it("lempar NotFoundException kalau produk ga ada", async () => {
      prismaMock.product.findUnique.mockResolvedValue(null);

      await expect(
        service.findByProduct(99, { page: 1, limit: 20 }),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.stockMovement.findMany).not.toHaveBeenCalled();
    });

    it("cuma mutasi produk ini, terbaru di atas, halaman 2 skip 20", async () => {
      prismaMock.product.findUnique.mockResolvedValue(product);
      prismaMock.stockMovement.findMany.mockResolvedValue([]);
      prismaMock.stockMovement.count.mockResolvedValue(0);

      await service.findByProduct(1, { page: 2, limit: 20 });

      expect(prismaMock.stockMovement.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { productId: 1 },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: 20,
          take: 20,
        }),
      );
      expect(prismaMock.stockMovement.count).toHaveBeenCalledWith({
        where: { productId: 1 },
      });
    });

    it("balikin info produk + mutasi + data pagination", async () => {
      const movements = [{ id: 3, type: "PURCHASE", qty: 20, stockAfter: 20 }];
      prismaMock.product.findUnique.mockResolvedValue(product);
      prismaMock.stockMovement.findMany.mockResolvedValue(movements);
      prismaMock.stockMovement.count.mockResolvedValue(1);

      const result = await service.findByProduct(1, { page: 1, limit: 20 });

      expect(result).toEqual({
        product,
        data: movements,
        total: 1,
        page: 1,
        limit: 20,
      });
    });
  });

  // opname: stok diganti jadi stok fisik, yang ga berubah dilewati
  describe("adjust", () => {
    it("lempar NotFoundException kalau produk ga ada, ga ada yang diubah", async () => {
      prismaMock.product.findUnique.mockResolvedValue(null);

      await expect(
        service.adjust(
          { note: "Opname", items: [{ productId: 99, physicalStock: 5 }] },
          7,
        ),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.stockMovement.create).not.toHaveBeenCalled();
    });

    it("stok fisik sama: dilewati, ga ada mutasi", async () => {
      prismaMock.product.findUnique.mockResolvedValue(product);

      const result = await service.adjust(
        { note: "Opname", items: [{ productId: 1, physicalStock: 20 }] },
        7,
      );

      expect(result).toEqual({ adjustedCount: 0, items: [] });
      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.stockMovement.create).not.toHaveBeenCalled();
    });

    it("ada selisih: stok diganti, catat mutasi ADJUSTMENT", async () => {
      prismaMock.product.findUnique.mockResolvedValue(product);

      const result = await service.adjust(
        {
          note: "  Barang rusak  ",
          items: [{ productId: 1, physicalStock: 15 }],
        },
        7,
      );

      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: 15 },
      });
      expect(prismaMock.stockMovement.create).toHaveBeenCalledWith({
        data: {
          productId: 1,
          type: "ADJUSTMENT",
          qty: -5,
          stockAfter: 15,
          note: "Barang rusak",
          createdById: 7,
        },
      });
      expect(result).toEqual({
        adjustedCount: 1,
        items: [
          {
            productId: 1,
            sku: "PRD-001",
            name: "Produk A",
            stockBefore: 20,
            stockAfter: 15,
            diff: -5,
          },
        ],
      });
    });
  });
});
