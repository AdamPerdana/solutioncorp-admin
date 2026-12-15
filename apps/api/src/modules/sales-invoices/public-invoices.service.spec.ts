import { NotFoundException, GoneException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import { PublicInvoicesService } from "./public-invoices.service.js";
import { SalesInvoicePdfService } from "./sales-invoice-pdf.service.js";

describe("PublicInvoicesService", () => {
  let service: PublicInvoicesService;

  const prismaMock = {
    salesInvoice: { findUnique: vi.fn() },
  };
  const companyProfileMock = { getOrFail: vi.fn() };
  const pdfServiceMock = { invoice: vi.fn() };

  const company = {
    id: 1,
    name: "PT Contoh Indonesia",
    address: "Jl. Contoh No. 1, Jakarta",
    phone: "0800000000",
    email: null,
    bankName: "BCA",
    bankAccount: "1234567890",
    bankHolder: "PT Contoh Indonesia",
    updatedAt: new Date(),
  };
  const invoice = {
    id: 50,
    number: "INV/20261214/161014",
    publicToken: "abcdefghijklmnopqrstuv",
    date: new Date("2026-12-14"),
    dueDate: new Date("2026-12-28"),
    paidAt: null,
    voidedAt: null,
    voidReason: null,
    paymentMethod: "TEMPO",
    customerName: "Customer A",
    shippingAddress: null,
    customer: { address: "Jakarta" },
    createdById: 7,
    subtotal: 105000,
    shippingCost: 0,
    total: 105000,
    items: [
      {
        id: 1,
        sku: "PRD-001",
        productName: "Produk A",
        qty: 20,
        price: 5250,
        costPrice: 4000,
        subtotal: 105000,
      },
    ],
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicInvoicesService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CompanyProfileService, useValue: companyProfileMock },
        { provide: SalesInvoicePdfService, useValue: pdfServiceMock },
      ],
    }).compile();

    service = module.get(PublicInvoicesService);
  });

  describe("findByToken", () => {
    it("token salah → NotFoundException", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(null);

      await expect(service.findByToken("salah")).rejects.toThrow(
        NotFoundException,
      );
    });

    it("pesanan yang belum dikirim (tanpa nomor) → NotFoundException", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...invoice,
        number: null,
      });

      await expect(service.findByToken("abc")).rejects.toThrow(
        NotFoundException,
      );
    });

    it("data aman untuk customer: tanpa HPP, id, admin", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(invoice);
      companyProfileMock.getOrFail.mockResolvedValue(company);

      const result = await service.findByToken(invoice.publicToken);
      const json = JSON.stringify(result);

      expect(result.number).toBe("INV/20261214/161014");
      expect(result.customerAddress).toBe("Jakarta");
      expect(result.company.bankAccount).toBe("1234567890");
      expect(json).not.toContain("costPrice");
      expect(json).not.toContain("createdById");
      expect(json).not.toContain("publicToken");
      expect(result).not.toHaveProperty("id");
    });
  });

  // link ditutup 3 hari setelah lunas
  describe("link setelah lunas", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-20T10:00:00Z"));
      companyProfileMock.getOrFail.mockResolvedValue(company);
    });

    it("lunas 2 hari lalu → masih bisa dibuka", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...invoice,
        paidAt: new Date("2026-12-18T10:00:00Z"),
      });

      await expect(service.findByToken("abc")).resolves.toMatchObject({
        number: invoice.number,
      });
    });

    it("lunas lebih dari 3 hari lalu → GoneException + nomor invoice & kontak", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        ...invoice,
        paidAt: new Date("2026-12-17T09:00:00Z"),
      });

      const error = await service.findByToken("abc").catch((e) => e);

      expect(error).toBeInstanceOf(GoneException);
      expect(error.getResponse()).toMatchObject({
        invoiceNumber: "INV/20261214/161014",
        company: { name: "PT Contoh Indonesia", phone: "0800000000" },
      });
    });

    it("PDF juga ikut ditutup", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        id: 50,
        number: invoice.number,
        paidAt: new Date("2026-12-01T10:00:00Z"),
      });

      await expect(service.pdf("abc")).rejects.toThrow(GoneException);
      expect(pdfServiceMock.invoice).not.toHaveBeenCalled();
    });
  });

  describe("pdf", () => {
    it("token salah → NotFoundException, PDF ga dibuat", async () => {
      prismaMock.salesInvoice.findUnique.mockResolvedValue(null);

      await expect(service.pdf("salah")).rejects.toThrow(NotFoundException);
      expect(pdfServiceMock.invoice).not.toHaveBeenCalled();
    });

    it("token benar → PDF invoice yang sama dengan admin", async () => {
      const file = { buffer: Buffer.from("%PDF"), fileName: "x.pdf" };
      prismaMock.salesInvoice.findUnique.mockResolvedValue({
        id: 50,
        number: "INV/20261214/161014",
        paidAt: null,
      });
      companyProfileMock.getOrFail.mockResolvedValue(company);
      pdfServiceMock.invoice.mockResolvedValue(file);

      await expect(service.pdf("abc")).resolves.toBe(file);
      expect(pdfServiceMock.invoice).toHaveBeenCalledWith(50);
    });
  });
});
