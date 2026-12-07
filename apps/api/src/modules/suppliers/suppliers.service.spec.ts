import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { SuppliersService } from "./suppliers.service.js";

describe("SuppliersService", () => {
  let service: SuppliersService;

  // mock prisma
  const prismaMock = {
    supplier: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  // sebelum tiap tes: reset mock, rakit service pake prisma mock
  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuppliersService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(SuppliersService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // findAll: cek where, skip/take, dan bentuk hasil pagination
  describe("findAll", () => {
    beforeEach(() => {
      prismaMock.supplier.findMany.mockResolvedValue([]);
      prismaMock.supplier.count.mockResolvedValue(0);
    });

    it("tanpa filter: halaman 1, 20 baris, where kosong", async () => {
      const result = await service.findAll({ page: 1, limit: 20 });

      expect(prismaMock.supplier.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: "asc" },
        skip: 0,
        take: 20,
      });
      expect(prismaMock.supplier.count).toHaveBeenCalledWith({ where: {} });
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 20 });
    });

    it("halaman 3, limit 10: skip 20, take 10", async () => {
      await service.findAll({ page: 3, limit: 10 });

      expect(prismaMock.supplier.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: "asc" },
        skip: 20,
        take: 10,
      });
    });

    it("search: cari di nama, telepon, atau alamat", async () => {
      await service.findAll({ search: "abc", page: 1, limit: 20 });

      const where = {
        OR: [
          { name: { contains: "abc" } },
          { phone: { contains: "abc" } },
          { address: { contains: "abc" } },
        ],
      };

      expect(prismaMock.supplier.findMany).toHaveBeenCalledWith({
        where,
        orderBy: { name: "asc" },
        skip: 0,
        take: 20,
      });
      expect(prismaMock.supplier.count).toHaveBeenCalledWith({ where });
    });

    it("status active: cuma yang aktif", async () => {
      await service.findAll({ status: "active", page: 1, limit: 20 });

      expect(prismaMock.supplier.count).toHaveBeenCalledWith({
        where: { isActive: true },
      });
    });

    it("status inactive: cuma yang nonaktif", async () => {
      await service.findAll({ status: "inactive", page: 1, limit: 20 });

      expect(prismaMock.supplier.count).toHaveBeenCalledWith({
        where: { isActive: false },
      });
    });

    it("balikin data dan total dari database", async () => {
      const suppliers = [{ id: 1, name: "Supplier A" }];
      prismaMock.supplier.findMany.mockResolvedValue(suppliers);
      prismaMock.supplier.count.mockResolvedValue(25);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        data: suppliers,
        total: 25,
        page: 1,
        limit: 20,
      });
    });
  });

  // findOne: ada -> dibalikin, ga ada -> 404
  describe("findOne", () => {
    it("balikin supplier kalau ada", async () => {
      const supplier = { id: 1, name: "Supplier A" };
      prismaMock.supplier.findUnique.mockResolvedValue(supplier);

      const result = await service.findOne(1);

      expect(result).toEqual(supplier);
      expect(prismaMock.supplier.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it("lempar NotFoundException kalau ga ada", async () => {
      prismaMock.supplier.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  // create: langsung simpan data dari dto
  describe("create", () => {
    it("simpan supplier pakai data dari dto", async () => {
      const dto = {
        name: "Supplier B",
        phone: "0800000000",
        address: "Jakarta",
        bankAccount: "BCA 1234567890",
      };
      prismaMock.supplier.create.mockResolvedValue({ id: 2, ...dto });

      const result = await service.create(dto);

      expect(result).toEqual({ id: 2, ...dto });
      expect(prismaMock.supplier.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  // update: 404 kalau ga ada, kalau ada langsung diupdate
  describe("update", () => {
    const existing = {
      id: 1,
      name: "Supplier A",
      bankAccount: "BCA 1234567890",
    };

    it("lempar NotFoundException kalau supplier ga ada", async () => {
      prismaMock.supplier.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { bankAccount: "Mandiri 9876543210" }),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.supplier.update).not.toHaveBeenCalled();
    });

    it("ubah rekening supplier", async () => {
      prismaMock.supplier.findUnique.mockResolvedValue(existing);
      prismaMock.supplier.update.mockResolvedValue({
        ...existing,
        bankAccount: "Mandiri 9876543210",
      });

      const result = await service.update(1, {
        bankAccount: "Mandiri 9876543210",
      });

      expect(result.bankAccount).toBe("Mandiri 9876543210");
      expect(prismaMock.supplier.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { bankAccount: "Mandiri 9876543210" },
      });
    });
  });
});
