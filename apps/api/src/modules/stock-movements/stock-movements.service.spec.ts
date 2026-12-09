import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { StockMovementsService } from "./stock-movements.service.js";

describe("StockMovementsService", () => {
  let service: StockMovementsService;

  const prismaMock = {
    product: { findUnique: vi.fn() },
    stockMovement: { findMany: vi.fn(), count: vi.fn() },
  };

  const product = { id: 1, sku: "PRD-001", name: "Produk A", stock: 20 };

  beforeEach(async () => {
    vi.resetAllMocks();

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
});
