import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { SalesInvoicesService } from "./sales-invoices.service.js";

describe("SalesInvoicesService", () => {
  let service: SalesInvoicesService;

  const prismaMock = {
    customer: { findUnique: vi.fn() },
    supplier: { findUnique: vi.fn() },
    product: { findMany: vi.fn(), update: vi.fn() },
    salesInvoice: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    salesInvoiceItem: { update: vi.fn() },
    stockMovement: { create: vi.fn() },
    customerPrice: { upsert: vi.fn() },
    purchaseOrder: { create: vi.fn(), update: vi.fn() },
    $transaction: vi.fn(),
  };

  const customer = {
    id: 1,
    name: "Customer A",
    phone: "0800000000",
    isActive: true,
  };
  const supplier = { id: 3, name: "Supplier A", isActive: true };
  const products = [
    {
      id: 1,
      sku: "PRD-001",
      name: "Produk A",
      costPrice: 4000,
      isActive: true,
    },
    {
      id: 2,
      sku: "PRD-002",
      name: "Produk B",
      costPrice: 9500,
      isActive: true,
    },
  ];
  const baseDto = {
    customerId: 1,
    date: "2026-12-14",
    shippingCost: 50000,
    items: [
      { productId: 1, qty: 100, price: 5250 },
      { productId: 2, qty: 30, price: 12000 },
    ],
  };

  // reset mock, transaction palsu langsung jalanin callback pake prismaMock
  beforeEach(async () => {
    vi.resetAllMocks();
    prismaMock.$transaction.mockImplementation(
      (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SalesInvoicesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(SalesInvoicesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  // findAll: status dihitung dari beberapa kolom + hari ini WIB
  describe("findAll", () => {
    beforeEach(() => {
      prismaMock.salesInvoice.findMany.mockResolvedValue([]);
      prismaMock.salesInvoice.count.mockResolvedValue(0);
    });

    it("status overdue: final, belum dibayar, jatuh tempo < hari ini WIB", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-14T18:00:00Z"));

      await service.findAll({ status: "overdue", page: 1, limit: 20 });

      expect(prismaMock.salesInvoice.count).toHaveBeenCalledWith({
        where: {
          status: "FINAL",
          paidAt: null,
          voidedAt: null,
          dueDate: { lt: new Date("2026-12-15") },
        },
      });
    });

    it("cari nomor/customer + rentang tanggal nota", async () => {
      await service.findAll({
        search: "abc",
        from: "2026-12-01",
        to: "2026-12-31",
        page: 1,
        limit: 20,
      });

      expect(prismaMock.salesInvoice.count).toHaveBeenCalledWith({
        where: {
          OR: [
            { number: { contains: "abc" } },
            { customerName: { contains: "abc" } },
          ],
          date: { gte: new Date("2026-12-01"), lte: new Date("2026-12-31") },
        },
      });
    });
  });

  describe("findOne", () => {
    it("lempar NotFoundException kalau ga ada", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  // create: jam dibekukan biar nomor INV/PO bisa dicek
  describe("create", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-14T07:43:12Z"));

      prismaMock.customer.findUnique.mockResolvedValue(customer);
      prismaMock.supplier.findUnique.mockResolvedValue(supplier);
      prismaMock.product.findMany.mockResolvedValue(products);
      prismaMock.salesInvoice.create.mockResolvedValue({ id: 50 });
      prismaMock.salesInvoice.findUnique.mockResolvedValue({ id: 50 });
      prismaMock.product.update.mockResolvedValue({ stock: 10 });
    });

    it("lempar NotFoundException kalau customer ga ada", async () => {
      prismaMock.customer.findUnique.mockResolvedValue(null);

      await expect(
        service.create(
          { ...baseDto, fulfillment: "WAREHOUSE", paymentOption: "PAID" },
          7,
        ),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("lempar BadRequestException kalau customer nonaktif", async () => {
      prismaMock.customer.findUnique.mockResolvedValue({
        ...customer,
        isActive: false,
      });

      await expect(
        service.create(
          { ...baseDto, fulfillment: "WAREHOUSE", paymentOption: "PAID" },
          7,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it("gudang + lunas: invoice final, stok dipotong, harga terakhir disimpan", async () => {
      await service.create(
        { ...baseDto, fulfillment: "WAREHOUSE", paymentOption: "PAID" },
        7,
      );

      expect(prismaMock.salesInvoice.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          number: "INV/20261214/144312",
          publicToken: expect.any(String),
          status: "FINAL",
          isDropship: false,
          customerName: "Customer A",
          paymentMethod: "TUNAI",
          termDays: 0,
          dueDate: new Date("2026-12-14"),
          paidAt: new Date("2026-12-14T07:43:12Z"),
          subtotal: 885000,
          total: 935000,
          items: {
            create: [
              expect.objectContaining({ productId: 1, costPrice: 4000 }),
              expect.objectContaining({ productId: 2, costPrice: 9500 }),
            ],
          },
        }),
      });
      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: { decrement: 100 } },
      });
      expect(prismaMock.stockMovement.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          type: "SALE",
          qty: -100,
          salesInvoiceId: 50,
        }),
      });
      expect(prismaMock.customerPrice.upsert).toHaveBeenCalledWith({
        where: { customerId_productId: { customerId: 1, productId: 1 } },
        update: { lastPrice: 5250 },
        create: { customerId: 1, productId: 1, lastPrice: 5250 },
      });
      expect(prismaMock.purchaseOrder.create).not.toHaveBeenCalled();
    });

    it("stok kurang: ditolak, harga terakhir ga disimpan", async () => {
      prismaMock.product.update.mockResolvedValueOnce({ stock: -70 });

      await expect(
        service.create(
          { ...baseDto, fulfillment: "WAREHOUSE", paymentOption: "PAID" },
          7,
        ),
      ).rejects.toThrow("Stok Produk A tidak cukup (sisa 30)");
      expect(prismaMock.stockMovement.create).not.toHaveBeenCalled();
      expect(prismaMock.customerPrice.upsert).not.toHaveBeenCalled();
    });

    it("dropship + tempo: stok ga disentuh, PO dropship dibuat", async () => {
      await service.create(
        {
          ...baseDto,
          fulfillment: "DROPSHIP",
          supplierId: 3,
          paymentOption: "TERM",
          termDays: 14,
        },
        7,
      );

      expect(prismaMock.salesInvoice.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          isDropship: true,
          paymentMethod: "TEMPO",
          termDays: 14,
          dueDate: new Date("2026-12-28"),
          paidAt: null,
        }),
      });
      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.purchaseOrder.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          number: "PO/20261214/144312",
          supplierId: 3,
          supplierName: "Supplier A",
          paymentMethod: "TEMPO",
          total: 685000,
          isDropship: true,
          salesInvoiceId: 50,
        }),
      });
    });

    it("kirim nanti: belum ada nomor, HPP, stok, & harga terakhir", async () => {
      await service.create(
        { ...baseDto, fulfillment: "SCHEDULED", paymentOption: "ON_DELIVERY" },
        7,
      );

      expect(prismaMock.salesInvoice.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          number: null,
          status: "SCHEDULED",
          deliveredAt: null,
          paidAt: null,
          items: {
            create: [
              expect.objectContaining({ costPrice: null }),
              expect.objectContaining({ costPrice: null }),
            ],
          },
        }),
      });
      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.customerPrice.upsert).not.toHaveBeenCalled();
    });
  });

  // deliver: pesanan jadi final, semua yang ditunda terjadi di sini
  describe("deliver", () => {
    const scheduled = {
      id: 60,
      status: "SCHEDULED",
      voidedAt: null,
      customerId: 1,
      termDays: 0,
      paidAt: null,
      items: [
        { id: 1, productId: 1, productName: "Produk A", qty: 10, price: 5250 },
      ],
    };

    it("lempar ConflictException kalau udah terkirim", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...scheduled,
        status: "FINAL",
      });

      await expect(service.deliver(60, {}, 7)).rejects.toThrow(
        "Pesanan sudah terkirim",
      );
    });

    it("berhasil: nomor terbit, HPP dikunci, stok dipotong, lunas", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-15T02:00:00Z"));
      prismaMock.salesInvoice.findUnique.mockResolvedValue(scheduled);
      prismaMock.product.findMany.mockResolvedValue([
        { id: 1, costPrice: 4200 },
      ]);
      prismaMock.product.update.mockResolvedValue({ stock: 15 });

      await service.deliver(60, { date: "2026-12-15", paid: true }, 7);

      expect(prismaMock.salesInvoice.update).toHaveBeenCalledWith({
        where: { id: 60 },
        data: expect.objectContaining({
          number: "INV/20261215/090000",
          status: "FINAL",
          date: new Date("2026-12-15"),
          dueDate: new Date("2026-12-15"),
          paidAt: new Date("2026-12-15T02:00:00Z"),
        }),
      });
      expect(prismaMock.salesInvoiceItem.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { costPrice: 4200 },
      });
      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: { decrement: 10 } },
      });
      expect(prismaMock.customerPrice.upsert).toHaveBeenCalled();
    });
  });

  describe("pay", () => {
    const unpaid = {
      id: 50,
      status: "FINAL",
      date: new Date("2026-12-10"),
      paidAt: null,
      voidedAt: null,
      items: [],
    };

    beforeEach(() => {
      vi.useFakeTimers();
      // 16 Des 2026 10:00 WIB
      vi.setSystemTime(new Date("2026-12-16T03:00:00Z"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("tanpa tanggal: lunas sekarang", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(unpaid);

      await service.pay(50, {});

      const { data } = prismaMock.salesInvoice.update.mock.calls[0][0];
      expect(data.paidAt).toEqual(new Date("2026-12-16T03:00:00Z"));
    });

    it("tanggal mundur: lunas di tanggal itu", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(unpaid);

      await service.pay(50, { date: "2026-12-15" });

      const { data } = prismaMock.salesInvoice.update.mock.calls[0][0];
      expect(data.paidAt).toEqual(new Date("2026-12-15"));
    });

    it("tolak tanggal di masa depan", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(unpaid);

      await expect(service.pay(50, { date: "2026-12-17" })).rejects.toThrow(
        BadRequestException,
      );
    });

    it("tolak tanggal sebelum tanggal invoice", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(unpaid);

      await expect(service.pay(50, { date: "2026-12-09" })).rejects.toThrow(
        BadRequestException,
      );
    });

    it("tolak yang sudah lunas, batal, atau belum dikirim", async () => {
      const cases = [
        { paidAt: new Date() },
        { voidedAt: new Date() },
        { status: "SCHEDULED" },
      ];

      for (const changes of cases) {
        prismaMock.salesInvoice.findUnique.mockResolvedValue({
          ...unpaid,
          ...changes,
        });
        await expect(service.pay(50, {})).rejects.toThrow(ConflictException);
      }
      expect(prismaMock.salesInvoice.update).not.toHaveBeenCalled();
    });
  });

  describe("regenerateLink", () => {
    const current = {
      id: 50,
      publicToken: "tokenLamaTokenLama1234",
      voidedAt: null,
      items: [],
    };

    it("ganti token dengan yang baru (22 karakter acak)", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(current);

      await service.regenerateLink(50);

      const { data } = prismaMock.salesInvoice.update.mock.calls[0][0];
      expect(data.publicToken).toMatch(/^[A-Za-z0-9_-]{22}$/);
      expect(data.publicToken).not.toBe(current.publicToken);
    });

    it("tolak invoice yang sudah batal", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...current,
        voidedAt: new Date(),
      });

      await expect(service.regenerateLink(50)).rejects.toThrow(
        ConflictException,
      );
      expect(prismaMock.salesInvoice.update).not.toHaveBeenCalled();
    });
  });

  // void: tergantung status & dropship
  describe("void", () => {
    const finalWarehouse = {
      id: 50,
      number: "INV/20261214/144312",
      status: "FINAL",
      isDropship: false,
      voidedAt: null,
      dropshipOrder: null,
      items: [{ productId: 1, productName: "Produk A", qty: 10 }],
    };

    it("lempar ConflictException kalau udah batal", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...finalWarehouse,
        voidedAt: new Date(),
      });

      await expect(service.void(50, "salah input", 7)).rejects.toThrow(
        ConflictException,
      );
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("invoice gudang: stok dikembalikan + mutasi VOID", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(finalWarehouse);
      prismaMock.product.update.mockResolvedValue({ stock: 25 });

      await service.void(50, "salah input", 7);

      expect(prismaMock.product.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { stock: { increment: 10 } },
      });
      expect(prismaMock.stockMovement.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          type: "VOID",
          qty: 10,
          stockAfter: 25,
          note: "Batal INV/20261214/144312",
        }),
      });
      expect(prismaMock.salesInvoice.update).toHaveBeenCalledWith({
        where: { id: 50 },
        data: { voidedAt: expect.any(Date), voidReason: "salah input" },
      });
    });

    it("invoice dropship: stok ga disentuh, PO dropship ikut batal", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...finalWarehouse,
        isDropship: true,
        dropshipOrder: { id: 9, number: "PO/20261214/144312" },
      });

      await service.void(50, "customer batal", 7);

      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.purchaseOrder.update).toHaveBeenCalledWith({
        where: { id: 9 },
        data: { voidedAt: expect.any(Date), voidReason: "customer batal" },
      });
    });

    it("pesanan kirim nanti: cukup ditandai batal", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...finalWarehouse,
        number: null,
        status: "SCHEDULED",
      });

      await service.void(50, "ga jadi", 7);

      expect(prismaMock.product.update).not.toHaveBeenCalled();
      expect(prismaMock.stockMovement.create).not.toHaveBeenCalled();
      expect(prismaMock.salesInvoice.update).toHaveBeenCalled();
    });
  });

  describe("createMarketplaceInvoice", () => {
    const items = [
      {
        productId: 1,
        sku: "PRD-001",
        productName: "Produk A",
        qty: 10,
        price: 5000,
        costPrice: 4000,
        subtotal: 50000,
      },
    ];
    const input = {
      date: new Date("2026-12-14"),
      items,
      at: new Date("2026-12-14T13:00:00Z"),
      adminId: 1,
    };

    beforeEach(() => {
      prismaMock.salesInvoice.create.mockResolvedValue({
        id: 9,
        number: "MP/20261214/200000",
      });
      prismaMock.product.update.mockResolvedValue({ stock: 90 });
    });

    it("dari gudang: lunas, nomor MP, stok dipotong", async () => {
      const result = await service.createMarketplaceInvoice(
        prismaMock as never,
        { ...input, supplier: null },
      );

      const { data } = prismaMock.salesInvoice.create.mock.calls[0][0];
      expect(data).toMatchObject({
        number: "MP/20261214/200000",
        channel: "MARKETPLACE",
        customerName: "Marketplace",
        paymentMethod: "TUNAI",
        total: 50000,
        isDropship: false,
      });
      expect(data.paidAt).not.toBeNull();
      expect(prismaMock.stockMovement.create).toHaveBeenCalled();
      expect(prismaMock.purchaseOrder.create).not.toHaveBeenCalled();
      expect(result).toEqual({
        id: 9,
        number: "MP/20261214/200000",
        total: 50000,
      });
    });

    it("dropship: stok ga disentuh, hutang ke supplier pakai harga modal", async () => {
      await service.createMarketplaceInvoice(prismaMock as never, {
        ...input,
        supplier: { id: 3, name: "Supplier A" },
      });

      expect(prismaMock.product.update).not.toHaveBeenCalled();
      const { data } = prismaMock.purchaseOrder.create.mock.calls[0][0];
      expect(data).toMatchObject({
        supplierId: 3,
        paymentMethod: "TEMPO",
        isDropship: true,
        total: 40000,
      });
    });
  });
});
