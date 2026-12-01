import { ConflictException, NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ProductsService } from "./products.service.js";

describe("ProductsService", () => {
  let service: ProductsService;

  // prisma mock: semua method prisma.product diganti mock function, biar bisa dicek dipanggil apa engga
  const prismaMock = {
    product: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  // sebelum tiap tes: reset mock, bikin service pake prisma palsu
  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(ProductsService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // findAll: cek bentuk "where" yang dikirim ke prisma sesuai filter
  describe("findAll", () => {
    beforeEach(() => {
      prismaMock.product.findMany.mockResolvedValue([]);
    });

    it("tanpa filter: where kosong", async () => {
      await service.findAll({});

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: "asc" },
      });
    });

    it("search: cari di nama atau SKU", async () => {
      await service.findAll({ search: "abc" });

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: {
          OR: [{ name: { contains: "abc" } }, { sku: { contains: "abc" } }],
        },
        orderBy: { name: "asc" },
      });
    });

    it("status active: cuma yang aktif", async () => {
      await service.findAll({ status: "active" });

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { name: "asc" },
      });
    });

    it("status inactive: cuma yang nonaktif", async () => {
      await service.findAll({ status: "inactive" });

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: { isActive: false },
        orderBy: { name: "asc" },
      });
    });

    it("status all: where kosong", async () => {
      await service.findAll({ status: "all" });

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: "asc" },
      });
    });

    it("search + status digabung", async () => {
      await service.findAll({ search: "abc", status: "active" });

      expect(prismaMock.product.findMany).toHaveBeenCalledWith({
        where: {
          OR: [{ name: { contains: "abc" } }, { sku: { contains: "abc" } }],
          isActive: true,
        },
        orderBy: { name: "asc" },
      });
    });
  });

  // findOne: ada -> dibalikin, ga ada -> 404
  describe("findOne", () => {
    it("balikin produk kalau ada", async () => {
      const product = { id: 1, sku: "PRD-001", name: "Produk A" };
      prismaMock.product.findUnique.mockResolvedValue(product);

      const result = await service.findOne(1);

      expect(result).toEqual(product);
      expect(prismaMock.product.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it("lempar NotFoundException kalau ga ada", async () => {
      prismaMock.product.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  // create: SKU baru -> disimpen, SKU kembar -> 409 & ga disimpen
  describe("create", () => {
    const dto = {
      sku: "PRD-002",
      name: "Produk B",
      defaultPrice: 10000,
      costPrice: 7000,
    };

    it("bikin produk kalau SKU belum dipakai", async () => {
      prismaMock.product.findUnique.mockResolvedValue(null);
      prismaMock.product.create.mockResolvedValue({ id: 2, ...dto });

      const result = await service.create(dto);

      expect(result).toEqual({ id: 2, ...dto });
      expect(prismaMock.product.create).toHaveBeenCalledWith({ data: dto });
    });

    it("lempar ConflictException kalau SKU kembar", async () => {
      prismaMock.product.findUnique.mockResolvedValue({
        id: 1,
        sku: "PRD-002",
      });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(prismaMock.product.create).not.toHaveBeenCalled();
    });
  });

  // update: 404 kalau ga ada, SKU cuma dicek kalau diganti
  // findUnique bisa kepanggil 2x: pertama di findOne, kedua cek SKU
  describe("update", () => {
    const existing = { id: 1, sku: "PRD-001", name: "Produk A" };

    it("lempar NotFoundException kalau produk ga ada", async () => {
      prismaMock.product.findUnique.mockResolvedValue(null);

      await expect(service.update(99, { defaultPrice: 1 })).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.product.update).not.toHaveBeenCalled();
    });

    it("ubah harga tanpa cek SKU", async () => {
      prismaMock.product.findUnique.mockResolvedValue(existing);
      prismaMock.product.update.mockResolvedValue({
        ...existing,
        defaultPrice: 12000,
      });

      const result = await service.update(1, { defaultPrice: 12000 });

      expect(result.defaultPrice).toBe(12000);
      expect(prismaMock.product.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { defaultPrice: 12000 },
      });
    });

    it("SKU sendiri lolos", async () => {
      prismaMock.product.findUnique.mockResolvedValue(existing);
      prismaMock.product.update.mockResolvedValue(existing);

      await service.update(1, { sku: "PRD-001" });

      expect(prismaMock.product.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.product.update).toHaveBeenCalled();
    });

    it("ganti ke SKU yang belum dipakai", async () => {
      prismaMock.product.findUnique
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(null);
      prismaMock.product.update.mockResolvedValue({
        ...existing,
        sku: "PRD-009",
      });

      await service.update(1, { sku: "PRD-009" });

      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { sku: "PRD-009" },
      });
    });

    it("lempar ConflictException kalau SKU punya produk lain", async () => {
      prismaMock.product.findUnique
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce({ id: 2, sku: "PRD-002" });

      await expect(service.update(1, { sku: "PRD-002" })).rejects.toThrow(
        ConflictException,
      );
      expect(prismaMock.product.update).not.toHaveBeenCalled();
    });
  });
});
