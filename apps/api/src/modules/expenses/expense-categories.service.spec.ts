import { ConflictException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ExpenseCategoriesService } from "./expense-categories.service.js";

describe("ExpenseCategoriesService", () => {
  let service: ExpenseCategoriesService;

  const prismaMock = {
    expenseCategory: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExpenseCategoriesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(ExpenseCategoriesService);
  });

  it("status active cuma ambil yang aktif", async () => {
    prismaMock.expenseCategory.findMany.mockResolvedValue([]);

    await service.findAll("active");

    const { where } = prismaMock.expenseCategory.findMany.mock.calls[0][0];
    expect(where).toEqual({ isActive: true });
  });

  it("nama kembar → 409", async () => {
    prismaMock.expenseCategory.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("duplikat", {
        code: "P2002",
        clientVersion: "7",
      }),
    );

    await expect(service.create({ name: "Sewa" })).rejects.toThrow(
      new ConflictException("Nama kategori sudah dipakai"),
    );
  });
});
