import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ExpensesService, monthRange } from "./expenses.service.js";

describe("ExpensesService", () => {
  let service: ExpensesService;

  const prismaMock = {
    expense: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    expenseCategory: { findUnique: vi.fn() },
  };

  function expense(changes: Record<string, unknown>) {
    return {
      id: 1,
      date: new Date("2026-12-10"),
      amount: 100_000,
      note: null,
      voidedAt: null,
      createdAt: new Date("2026-12-10T03:00:00Z"),
      category: { id: 1, name: "Sewa" },
      ...changes,
    };
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-16T03:00:00Z"));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExpensesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(ExpensesService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("monthRange: awal bulan sampai sebelum bulan depan", () => {
    expect(monthRange("2026-12")).toEqual({
      from: new Date("2026-12-01"),
      to: new Date("2027-01-01"),
    });
  });

  it("tanpa bulan pakai bulan ini", async () => {
    prismaMock.expense.findMany.mockResolvedValue([]);

    const result = await service.findAll();

    expect(result.month).toBe("2026-12");
    const { where } = prismaMock.expense.findMany.mock.calls[0][0];
    expect(where).toEqual({
      date: { gte: new Date("2026-12-01"), lt: new Date("2027-01-01") },
    });
  });

  it("total per kategori tanpa yang batal, urut dari terbesar", async () => {
    prismaMock.expense.findMany.mockResolvedValue([
      expense({ id: 1, amount: 100_000 }),
      expense({ id: 2, amount: 50_000, category: { id: 2, name: "Packing" } }),
      expense({ id: 3, amount: 300_000, category: { id: 2, name: "Packing" } }),
      expense({ id: 4, amount: 999_000, voidedAt: new Date() }),
    ]);

    const { summary, data } = await service.findAll("2026-12");

    expect(data).toHaveLength(4);
    expect(summary).toEqual({
      total: 450_000,
      count: 3,
      byCategory: [
        { categoryId: 2, name: "Packing", total: 350_000 },
        { categoryId: 1, name: "Sewa", total: 100_000 },
      ],
    });
  });

  it("tanggal masa depan ditolak", async () => {
    await expect(
      service.create({ date: "2026-12-17", categoryId: 1, amount: 1000 }, 1),
    ).rejects.toThrow(BadRequestException);
  });

  it("kategori nonaktif ditolak", async () => {
    prismaMock.expenseCategory.findUnique.mockResolvedValue({
      id: 1,
      isActive: false,
    });

    await expect(
      service.create({ date: "2026-12-16", categoryId: 1, amount: 1000 }, 1),
    ).rejects.toThrow(new BadRequestException("Kategori sudah nonaktif"));
  });

  it("catatan kosong disimpan null", async () => {
    prismaMock.expenseCategory.findUnique.mockResolvedValue({
      id: 1,
      isActive: true,
    });

    await service.create(
      { date: "2026-12-16", categoryId: 1, amount: 1000, note: "  " },
      7,
    );

    const { data } = prismaMock.expense.create.mock.calls[0][0];
    expect(data).toMatchObject({ note: null, createdById: 7 });
  });

  it("biaya batal ga bisa diedit atau dibatalkan lagi", async () => {
    prismaMock.expense.findUnique.mockResolvedValue({
      id: 1,
      categoryId: 1,
      voidedAt: new Date(),
    });

    await expect(service.update(1, { amount: 5000 })).rejects.toThrow(
      ConflictException,
    );
    await expect(service.void(1)).rejects.toThrow(ConflictException);
  });

  it("biaya ga ada → 404", async () => {
    prismaMock.expense.findUnique.mockResolvedValue(null);

    await expect(service.void(99)).rejects.toThrow(NotFoundException);
  });
});
