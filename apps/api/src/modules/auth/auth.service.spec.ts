import { UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { AuthService } from "./auth.service.js";
import { verifyPassword } from "./password.js";

// palsukan modul password, biar ga jalanin bcrypt beneran
vi.mock("./password.js", () => ({
  verifyPassword: vi.fn(),
  hashPassword: vi.fn(),
}));

describe("AuthService", () => {
  let service: AuthService;

  // prisma & jwt palsu
  const prismaMock = {
    admin: {
      findUnique: vi.fn(),
    },
  };
  const jwtMock = {
    signAsync: vi.fn(),
  };

  // admin contoh di "database"
  const admin = {
    id: 1,
    username: "admin.test",
    name: "Admin Test",
    passwordHash: "$2b$10$hashpalsu",
    isActive: true,
    isMaster: true,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  // login: semua kondisi gagal harus 401 dengan pesan yang sama,
  // dan tiket (JWT) cuma dibuat kalau semua cek lolos
  describe("login", () => {
    it("lempar 401 kalau username ga ada", async () => {
      prismaMock.admin.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ username: "tidakada", password: "apa-saja" }),
      ).rejects.toThrow(
        new UnauthorizedException("Username atau password salah"),
      );
      expect(verifyPassword).not.toHaveBeenCalled();
      expect(jwtMock.signAsync).not.toHaveBeenCalled();
    });

    it("lempar 401 kalau akun nonaktif", async () => {
      prismaMock.admin.findUnique.mockResolvedValue({
        ...admin,
        isActive: false,
      });

      await expect(
        service.login({ username: "admin.test", password: "benar123" }),
      ).rejects.toThrow(
        new UnauthorizedException("Username atau password salah"),
      );
      expect(jwtMock.signAsync).not.toHaveBeenCalled();
    });

    it("lempar 401 kalau password salah", async () => {
      prismaMock.admin.findUnique.mockResolvedValue(admin);
      vi.mocked(verifyPassword).mockResolvedValue(false);

      await expect(
        service.login({ username: "admin.test", password: "salah123" }),
      ).rejects.toThrow(
        new UnauthorizedException("Username atau password salah"),
      );
      expect(jwtMock.signAsync).not.toHaveBeenCalled();
    });

    it("username dirapikan (trim + huruf kecil) sebelum dicari", async () => {
      prismaMock.admin.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ username: "  Admin.Test ", password: "apa-saja" }),
      ).rejects.toThrow(UnauthorizedException);
      expect(prismaMock.admin.findUnique).toHaveBeenCalledWith({
        where: { username: "admin.test" },
      });
    });

    it("berhasil: balikin token + data admin tanpa passwordHash", async () => {
      prismaMock.admin.findUnique.mockResolvedValue(admin);
      vi.mocked(verifyPassword).mockResolvedValue(true);
      jwtMock.signAsync.mockResolvedValue("token-palsu");

      const result = await service.login({
        username: "admin.test",
        password: "benar123",
      });

      expect(verifyPassword).toHaveBeenCalledWith(
        "benar123",
        admin.passwordHash,
      );
      expect(jwtMock.signAsync).toHaveBeenCalledWith({ sub: 1 });
      expect(result).toEqual({
        token: "token-palsu",
        admin: {
          id: 1,
          username: "admin.test",
          name: "Admin Test",
          isMaster: true,
        },
      });
      expect(result.admin).not.toHaveProperty("passwordHash");
    });
  });
});
