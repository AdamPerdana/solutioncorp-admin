import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CustomersService } from "./customers.service.js";

describe("CustomersService", () => {
  let service: CustomersService;

  // mock prisma
  const prismaMock = {
    customer: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    customerPrice: { findMany: vi.fn() },
  };

  // sebelum tiap tes: reset mock, rakit service pake prisma mock
  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(CustomersService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // findAll: cek where, skip/take, dan bentuk hasil pagination
  describe("findAll", () => {
    beforeEach(() => {
      prismaMock.customer.findMany.mockResolvedValue([]);
      prismaMock.customer.count.mockResolvedValue(0);
    });

    it("tanpa filter: halaman 1, 20 baris, where kosong", async () => {
      const result = await service.findAll({ page: 1, limit: 20 });

      expect(prismaMock.customer.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { name: "asc" },
        skip: 0,
        take: 20,
      });
      expect(prismaMock.customer.count).toHaveBeenCalledWith({ where: {} });
      expect(result).toEqual({ data: [], total: 0, page: 1, limit: 20 });
    });

    it("halaman 3, limit 10: skip 20, take 10", async () => {
      await service.findAll({ page: 3, limit: 10 });

      expect(prismaMock.customer.findMany).toHaveBeenCalledWith({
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

      expect(prismaMock.customer.findMany).toHaveBeenCalledWith({
        where,
        orderBy: { name: "asc" },
        skip: 0,
        take: 20,
      });
      expect(prismaMock.customer.count).toHaveBeenCalledWith({ where });
    });

    it("status active: cuma yang aktif", async () => {
      await service.findAll({ status: "active", page: 1, limit: 20 });

      expect(prismaMock.customer.count).toHaveBeenCalledWith({
        where: { isActive: true },
      });
    });

    it("status inactive: cuma yang nonaktif", async () => {
      await service.findAll({ status: "inactive", page: 1, limit: 20 });

      expect(prismaMock.customer.count).toHaveBeenCalledWith({
        where: { isActive: false },
      });
    });

    it("balikin data dan total dari database", async () => {
      const customers = [{ id: 1, name: "Customer A" }];
      prismaMock.customer.findMany.mockResolvedValue(customers);
      prismaMock.customer.count.mockResolvedValue(25);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        data: customers,
        total: 25,
        page: 1,
        limit: 20,
      });
    });
  });

  // findOne: ada -> dibalikin, ga ada -> 404
  describe("findOne", () => {
    it("balikin customer kalau ada", async () => {
      const customer = { id: 1, name: "Customer A" };
      prismaMock.customer.findUnique.mockResolvedValue(customer);

      const result = await service.findOne(1);

      expect(result).toEqual(customer);
      expect(prismaMock.customer.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it("lempar NotFoundException kalau ga ada", async () => {
      prismaMock.customer.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  // findPrices: 404 kalau customer ga ada, kalau ada ambil harga terakhirnya
  describe("findPrices", () => {
    it("lempar NotFoundException kalau customer ga ada", async () => {
      prismaMock.customer.findUnique.mockResolvedValue(null);

      await expect(service.findPrices(99)).rejects.toThrow(NotFoundException);
      expect(prismaMock.customerPrice.findMany).not.toHaveBeenCalled();
    });

    it("balikin harga terakhir milik customer itu", async () => {
      const prices = [{ productId: 1, lastPrice: 5250, updatedAt: new Date() }];
      prismaMock.customer.findUnique.mockResolvedValue({ id: 1 });
      prismaMock.customerPrice.findMany.mockResolvedValue(prices);

      const result = await service.findPrices(1);

      expect(result).toEqual(prices);
      expect(prismaMock.customerPrice.findMany).toHaveBeenCalledWith({
        where: { customerId: 1 },
        select: { productId: true, lastPrice: true, updatedAt: true },
      });
    });
  });

  // create: langsung simpan data dari dto
  describe("create", () => {
    it("simpan customer pakai data dari dto", async () => {
      const dto = {
        name: "Customer B",
        phone: "0800000000",
        address: "Jakarta",
        defaultTermDays: 7,
      };
      prismaMock.customer.create.mockResolvedValue({ id: 2, ...dto });

      const result = await service.create(dto);

      expect(result).toEqual({ id: 2, ...dto });
      expect(prismaMock.customer.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  // update: 404 kalau ga ada, kalau ada langsung diupdate
  describe("update", () => {
    const existing = { id: 1, name: "Customer A", defaultTermDays: 0 };

    it("lempar NotFoundException kalau customer ga ada", async () => {
      prismaMock.customer.findUnique.mockResolvedValue(null);

      await expect(service.update(99, { defaultTermDays: 7 })).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.customer.update).not.toHaveBeenCalled();
    });

    it("ubah tempo customer", async () => {
      prismaMock.customer.findUnique.mockResolvedValue(existing);
      prismaMock.customer.update.mockResolvedValue({
        ...existing,
        defaultTermDays: 14,
      });

      const result = await service.update(1, { defaultTermDays: 14 });

      expect(result.defaultTermDays).toBe(14);
      expect(prismaMock.customer.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { defaultTermDays: 14 },
      });
    });
  });
});
