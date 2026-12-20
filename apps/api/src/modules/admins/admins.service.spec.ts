import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import { AdminsService } from "./admins.service.js";

vi.mock("../auth/password.js", () => ({
  verifyPassword: vi.fn(),
  hashPassword: vi.fn(),
}));

describe("AdminsService", () => {
  let service: AdminsService;

  const prismaMock = {
    admin: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const admin = {
    id: 2,
    name: "Staf",
    username: "staf",
    passwordHash: "hash-lama",
    isActive: true,
    isMaster: false,
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.mocked(hashPassword).mockResolvedValue("hash-baru");

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(AdminsService);
  });

  it("admin baru selalu admin biasa, password di-hash", async () => {
    await service.create({
      name: "Staf",
      username: "staf",
      password: "rahasia123",
    });

    const { data } = prismaMock.admin.create.mock.calls[0][0];
    expect(data).toEqual({
      name: "Staf",
      username: "staf",
      passwordHash: "hash-baru",
    });
  });

  it("master ga bisa dinonaktifkan", async () => {
    prismaMock.admin.findUnique.mockResolvedValue({ ...admin, isMaster: true });

    await expect(service.update(1, { isActive: false })).rejects.toThrow(
      new BadRequestException("Akun master tidak bisa dinonaktifkan"),
    );
    expect(prismaMock.admin.update).not.toHaveBeenCalled();
  });

  it("admin biasa bisa dinonaktifkan", async () => {
    prismaMock.admin.findUnique.mockResolvedValue(admin);

    await service.update(2, { isActive: false });

    expect(prismaMock.admin.update).toHaveBeenCalled();
  });

  it("ganti password sendiri: password lama harus benar", async () => {
    prismaMock.admin.findUnique.mockResolvedValue(admin);
    vi.mocked(verifyPassword).mockResolvedValue(false);

    await expect(
      service.changeOwnPassword(2, {
        currentPassword: "salah",
        newPassword: "baru12345",
      }),
    ).rejects.toThrow(new BadRequestException("Password lama salah"));
  });

  it("mode demo ga bisa ganti password sendiri", async () => {
    vi.stubEnv("DEMO_MODE", "true");

    await expect(
      service.changeOwnPassword(2, {
        currentPassword: "demo123",
        newPassword: "baru12345",
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(prismaMock.admin.update).not.toHaveBeenCalled();

    vi.unstubAllEnvs();
  });

  it("reset password admin lain langsung ganti hash", async () => {
    prismaMock.admin.findUnique.mockResolvedValue(admin);

    await service.resetPassword(2, "baru12345");

    expect(prismaMock.admin.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { passwordHash: "hash-baru" },
    });
  });
});
