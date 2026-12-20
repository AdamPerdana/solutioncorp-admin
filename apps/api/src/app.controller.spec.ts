import { ServiceUnavailableException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "./app.controller.js";
import { PrismaService } from "./prisma/prisma.service.js";

describe("AppController", () => {
  let appController: AppController;
  const prismaMock = { $queryRaw: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: PrismaService, useValue: prismaMock }],
    }).compile();

    appController = app.get(AppController);
  });

  it("health balikin status ok kalau database nyambung", async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    await expect(appController.health()).resolves.toEqual({ status: "ok" });
  });

  it("health 503 kalau database mati", async () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error("connect ECONNREFUSED"));

    await expect(appController.health()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it("demo: false kalau DEMO_MODE ga diisi", () => {
    expect(appController.demo()).toEqual({ demo: false });
  });

  it("demo nampilin akun kalau DEMO_MODE=true", () => {
    vi.stubEnv("DEMO_MODE", "true");

    expect(appController.demo()).toEqual({
      demo: true,
      username: "demo",
      password: "demo123",
    });

    vi.unstubAllEnvs();
  });
});
