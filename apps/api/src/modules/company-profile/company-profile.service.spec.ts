import { ConflictException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CompanyProfileService } from "./company-profile.service.js";

describe("CompanyProfileService", () => {
  let service: CompanyProfileService;

  const prismaMock = {
    companyProfile: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
  };

  const profile = {
    id: 1,
    name: "PT Contoh Indonesia",
    address: "Jl. Contoh No. 1, Jakarta",
    phone: "0800000000",
    email: null,
    bankName: "BCA",
    bankAccount: "1234567890",
    bankHolder: "PT Contoh Indonesia",
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompanyProfileService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(CompanyProfileService);
  });

  it("service berhasil dibuat", () => {
    expect(service).toBeDefined();
  });

  describe("findOne", () => {
    it("selalu cari baris id 1", async () => {
      prismaMock.companyProfile.findUnique.mockResolvedValue(profile);

      const result = await service.findOne();

      expect(result).toEqual(profile);
      expect(prismaMock.companyProfile.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });

  describe("getOrFail", () => {
    it("lempar ConflictException kalau profil belum diisi", async () => {
      prismaMock.companyProfile.findUnique.mockResolvedValue(null);

      await expect(service.getOrFail()).rejects.toThrow(ConflictException);
    });

    it("balikin profil kalau sudah diisi", async () => {
      prismaMock.companyProfile.findUnique.mockResolvedValue(profile);

      await expect(service.getOrFail()).resolves.toEqual(profile);
    });
  });

  // update: upsert id 1, email kosong disimpan sebagai null
  describe("update", () => {
    const { id: _id, ...dto } = { ...profile, email: undefined };

    it("upsert id 1, email ga dikirim → null", async () => {
      await service.update(dto);

      expect(prismaMock.companyProfile.upsert).toHaveBeenCalledWith({
        where: { id: 1 },
        update: { ...dto, email: null },
        create: { id: 1, ...dto, email: null },
      });
    });

    it("email dikirim → ikut disimpan", async () => {
      await service.update({ ...dto, email: "admin@contoh.id" });

      expect(prismaMock.companyProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: expect.objectContaining({ email: "admin@contoh.id" }),
        }),
      );
    });
  });
});
