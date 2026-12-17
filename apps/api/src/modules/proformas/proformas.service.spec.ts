import { BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import type { CreateProformaDto } from "./dto/create-proforma.dto.js";
import { ProformasService } from "./proformas.service.js";

describe("ProformasService", () => {
  let service: ProformasService;

  const companyMock = {
    getOrFail: vi.fn().mockResolvedValue({
      name: "PT Contoh Indonesia",
      address: "Jl. Contoh No. 1, Jakarta",
      phone: "0800000000",
      email: null,
      bankName: "BCA",
      bankAccount: "1234567890",
      bankHolder: "PT Contoh Indonesia",
    }),
  };

  function dto(changes: Partial<CreateProformaDto> = {}): CreateProformaDto {
    return {
      type: "PROFORMA",
      number: "PI/20261217/201605",
      date: "2026-12-17",
      customerName: "Customer A",
      shippingCost: 0,
      items: [{ sku: "PRD-001", productName: "Produk 1", qty: 2, price: 50 }],
      ...changes,
    };
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProformasService,
        { provide: CompanyProfileService, useValue: companyMock },
      ],
    }).compile();

    service = module.get(ProformasService);
  });

  it("bikin PDF dengan nama file dari nomor + customer", async () => {
    const result = await service.pdf(dto());

    expect(result.fileName).toBe("PI-20261217-201605 Customer A.pdf");
    expect(result.buffer.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("tanggal berlaku sebelum tanggal dokumen ditolak", async () => {
    await expect(service.pdf(dto({ dueDate: "2026-12-16" }))).rejects.toThrow(
      new BadRequestException("Berlaku s/d tidak boleh sebelum tanggal"),
    );
  });

  it("total kebesaran ditolak", async () => {
    const items = [
      { productName: "Barang mahal", qty: 1_000_000, price: 1_000_000 },
    ];

    await expect(service.pdf(dto({ items }))).rejects.toThrow(
      BadRequestException,
    );
  });
});
