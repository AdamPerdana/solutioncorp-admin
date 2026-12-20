import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types.js";
import { AppController } from "./../src/app.controller.js";
import { PrismaService } from "./../src/prisma/prisma.service.js";

describe("Health (e2e)", () => {
  let app: INestApplication<App>;
  const prismaMock = { $queryRaw: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: PrismaService, useValue: prismaMock }],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it("GET /health → 200 kalau database nyambung", () => {
    prismaMock.$queryRaw.mockResolvedValue([{ 1: 1 }]);

    return request(app.getHttpServer())
      .get("/health")
      .expect(200)
      .expect({ status: "ok" });
  });

  it("GET /health → 503 kalau database mati", () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error("connect ECONNREFUSED"));

    return request(app.getHttpServer()).get("/health").expect(503);
  });
});
