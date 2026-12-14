import { ConflictException, NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import { SalesInvoicePdfService } from "./sales-invoice-pdf.service.js";

describe("SalesInvoicePdfService", () => {
  let service: SalesInvoicePdfService;

  const prismaMock = {
    salesInvoice: { findUnique: vi.fn() },
  };
  const companyProfileMock = { getOrFail: vi.fn() };

  const company = {
    name: "PT Contoh Indonesia",
    address: "Jl. Contoh No. 1, Jakarta",
    phone: "0800000000",
    email: null,
    bankName: "BCA",
    bankAccount: "1234567890",
    bankHolder: "PT Contoh Indonesia",
  };
  const invoice = {
    id: 50,
    number: "INV/20261214/161014",
    date: new Date("2026-12-14"),
    dueDate: new Date("2026-12-28"),
    customerName: "Customer A",
    shippingAddress: null,
    customer: { address: "JAKARTA" },
    paidAt: null,
    voidedAt: null,
    subtotal: 105000,
    shippingCost: 0,
    total: 105000,
    items: [
      {
        sku: "PRD-001",
        productName: "Produk A",
        qty: 20,
        price: 5250,
        subtotal: 105000,
      },
    ],
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SalesInvoicePdfService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CompanyProfileService, useValue: companyProfileMock },
      ],
    }).compile();

    service = module.get(SalesInvoicePdfService);
  });

  it("lempar NotFoundException kalau invoice ga ada", async () => {
    prismaMock.salesInvoice.findUnique.mockResolvedValue(null);

    await expect(service.invoice(99)).rejects.toThrow(NotFoundException);
  });

  it("tolak pesanan kirim nanti yang belum punya nomor", async () => {
    prismaMock.salesInvoice.findUnique.mockResolvedValue({
      ...invoice,
      number: null,
    });

    await expect(service.invoice(50)).rejects.toThrow(
      "Pesanan belum dikirim, nota belum punya nomor",
    );
    expect(companyProfileMock.getOrFail).not.toHaveBeenCalled();
  });

  it("tolak kalau profil perusahaan belum diisi", async () => {
    prismaMock.salesInvoice.findUnique.mockResolvedValue(invoice);
    companyProfileMock.getOrFail.mockRejectedValue(new ConflictException());

    await expect(service.invoice(50)).rejects.toThrow(ConflictException);
  });

  it("invoice: balikin file PDF + nama file", async () => {
    prismaMock.salesInvoice.findUnique.mockResolvedValue(invoice);
    companyProfileMock.getOrFail.mockResolvedValue(company);

    const result = await service.invoice(50);

    expect(result.fileName).toBe("INV-20261214-161014 Customer A.pdf");
    expect(result.buffer.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("surat jalan: nama file pakai awalan SJ", async () => {
    prismaMock.salesInvoice.findUnique.mockResolvedValue(invoice);
    companyProfileMock.getOrFail.mockResolvedValue(company);

    const result = await service.deliveryNote(50);

    expect(result.fileName).toBe("SJ-INV-20261214-161014 Customer A.pdf");
    expect(result.buffer.subarray(0, 4).toString()).toBe("%PDF");
  });
});
