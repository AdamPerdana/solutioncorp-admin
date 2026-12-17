import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { SalesInvoicesService } from "../sales-invoices/sales-invoices.service.js";
import { appendAdd, MarketplaceService } from "./marketplace.service.js";

describe("MarketplaceService", () => {
  let service: MarketplaceService;

  const prismaMock = {
    product: { findUnique: vi.fn() },
    supplier: { findUnique: vi.fn() },
    salesInvoiceItem: { findFirst: vi.fn() },
    marketplaceCartLine: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const salesMock = {
    createMarketplaceInvoice: vi.fn(),
    isDuplicateNumber: vi.fn(),
  };

  const product = {
    id: 1,
    sku: "PRD-001",
    name: "Produk 1",
    defaultPrice: 50_000,
    costPrice: 30_000,
    isActive: true,
  };

  function line(changes: Record<string, unknown>) {
    return {
      id: 1,
      productId: 1,
      supplierId: null,
      qty: 10,
      price: 52_000,
      product,
      supplier: null,
      ...changes,
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T13:00:00Z"));
    prismaMock.marketplaceCartLine.findMany.mockResolvedValue([]);
    prismaMock.$transaction.mockImplementation((fn) => fn(prismaMock));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MarketplaceService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: SalesInvoicesService, useValue: salesMock },
      ],
    }).compile();

    service = module.get(MarketplaceService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("appendAdd: tambahan dicatat, kalau kepanjangan cukup totalnya", () => {
    expect(appendAdd("10", 110, 100)).toBe("10 + 100");
    expect(appendAdd("1".repeat(254), 999, 5)).toBe("999");
  });

  it("produk + sumber yang sama → qty dijumlah", async () => {
    prismaMock.product.findUnique.mockResolvedValue(product);
    prismaMock.marketplaceCartLine.findUnique.mockResolvedValue({
      qty: 10,
      adds: "10",
    });

    await service.add({ productId: 1, qty: 100 });

    expect(prismaMock.marketplaceCartLine.update).toHaveBeenCalledWith({
      where: { key: "1:0" },
      data: { qty: 110, adds: "10 + 100" },
    });
  });

  it("baris baru pakai harga marketplace terakhir, kalau belum ada harga default", async () => {
    prismaMock.product.findUnique.mockResolvedValue(product);
    prismaMock.supplier.findUnique.mockResolvedValue({ id: 2, isActive: true });
    prismaMock.marketplaceCartLine.findUnique.mockResolvedValue(null);
    prismaMock.salesInvoiceItem.findFirst.mockResolvedValue(null);

    await service.add({ productId: 1, supplierId: 2, qty: 5 });

    const { data } = prismaMock.marketplaceCartLine.create.mock.calls[0][0];
    expect(data).toMatchObject({ key: "1:2", supplierId: 2, price: 50_000 });
  });

  it("keranjang kosong ga bisa direkap", async () => {
    await expect(service.settle({}, 1)).rejects.toThrow(
      new BadRequestException("Keranjang masih kosong"),
    );
  });

  it("tanggal rekap masa depan ditolak", async () => {
    await expect(service.settle({ date: "2026-12-18" }, 1)).rejects.toThrow(
      BadRequestException,
    );
  });

  it("rekap dipecah: gudang 1, tiap supplier 1, lalu keranjang dikosongkan", async () => {
    const supplierA = { id: 2, name: "Supplier A", isActive: true };
    prismaMock.marketplaceCartLine.findMany.mockResolvedValue([
      line({ id: 1 }),
      line({ id: 2, qty: 20, supplierId: 2, supplier: supplierA }),
      line({ id: 3, qty: 5, supplierId: 2, supplier: supplierA }),
    ]);
    salesMock.createMarketplaceInvoice
      .mockResolvedValueOnce({ id: 10, number: "MP/1", total: 520_000 })
      .mockResolvedValueOnce({ id: 11, number: "MP/2", total: 1_300_000 });

    const result = await service.settle({}, 7);

    const calls = salesMock.createMarketplaceInvoice.mock.calls.map(
      (call) => call[1],
    );
    expect(calls[0]).toMatchObject({ supplier: null, adminId: 7 });
    expect(calls[0].items).toHaveLength(1);
    expect(calls[1]).toMatchObject({
      supplier: { id: 2, name: "Supplier A" },
    });
    expect(calls[1].items).toHaveLength(2);
    expect(calls[1].at.getTime() - calls[0].at.getTime()).toBe(1000);

    expect(prismaMock.marketplaceCartLine.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2, 3] } },
    });
    expect(result.invoices.map((i) => i.supplierName)).toEqual([
      null,
      "Supplier A",
    ]);
  });
});
