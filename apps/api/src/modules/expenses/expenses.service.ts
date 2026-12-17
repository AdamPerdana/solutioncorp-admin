import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
  CreateExpenseDto,
  ExpensesResponseDto,
  UpdateExpenseDto,
} from "./dto/expense.dto.js";

const SELECT = {
  id: true,
  date: true,
  amount: true,
  note: true,
  voidedAt: true,
  createdAt: true,
  category: { select: { id: true, name: true } },
} as const;

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(month?: string): Promise<ExpensesResponseDto> {
    const selected = month ?? todayInJakarta().toISOString().slice(0, 7);
    const { from, to } = monthRange(selected);

    const data = await this.prisma.expense.findMany({
      where: { date: { gte: from, lt: to } },
      orderBy: [{ date: "desc" }, { id: "desc" }],
      select: SELECT,
    });

    // yang batal tetap tampil di daftar, tapi ga ikut dihitung
    const active = data.filter((expense) => !expense.voidedAt);
    const totals = new Map<number, { name: string; total: number }>();
    for (const expense of active) {
      const row = totals.get(expense.category.id) ?? {
        name: expense.category.name,
        total: 0,
      };
      row.total += expense.amount;
      totals.set(expense.category.id, row);
    }

    return {
      month: selected,
      summary: {
        total: active.reduce((sum, expense) => sum + expense.amount, 0),
        count: active.length,
        byCategory: [...totals]
          .map(([categoryId, row]) => ({ categoryId, ...row }))
          .sort((a, b) => b.total - a.total),
      },
      data,
    };
  }

  async create(dto: CreateExpenseDto, adminId: number) {
    const date = this.checkDate(dto.date);
    await this.checkCategory(dto.categoryId);

    return this.prisma.expense.create({
      data: {
        date,
        categoryId: dto.categoryId,
        amount: dto.amount,
        note: dto.note?.trim() || null,
        createdById: adminId,
      },
      select: SELECT,
    });
  }

  async update(id: number, dto: UpdateExpenseDto) {
    const expense = await this.findOne(id);
    if (expense.voidedAt) {
      throw new ConflictException("Biaya sudah dibatalkan");
    }
    if (dto.categoryId && dto.categoryId !== expense.categoryId) {
      await this.checkCategory(dto.categoryId);
    }

    return this.prisma.expense.update({
      where: { id },
      data: {
        date: dto.date ? this.checkDate(dto.date) : undefined,
        categoryId: dto.categoryId,
        amount: dto.amount,
        note: dto.note === undefined ? undefined : dto.note.trim() || null,
      },
      select: SELECT,
    });
  }

  async void(id: number) {
    const expense = await this.findOne(id);
    if (expense.voidedAt) {
      throw new ConflictException("Biaya sudah dibatalkan");
    }

    return this.prisma.expense.update({
      where: { id },
      data: { voidedAt: new Date() },
      select: SELECT,
    });
  }

  private async findOne(id: number) {
    const expense = await this.prisma.expense.findUnique({ where: { id } });
    if (!expense) throw new NotFoundException("Biaya tidak ditemukan");
    return expense;
  }

  private checkDate(value: string) {
    const date = new Date(value);
    if (date > todayInJakarta()) {
      throw new BadRequestException("Tanggal biaya tidak boleh di masa depan");
    }
    return date;
  }

  private async checkCategory(id: number) {
    const category = await this.prisma.expenseCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException("Kategori tidak ditemukan");
    if (!category.isActive) {
      throw new BadRequestException("Kategori sudah nonaktif");
    }
  }
}

// "2026-12" → 1 Des sampai sebelum 1 Jan
export function monthRange(month: string) {
  const from = new Date(`${month}-01`);
  const to = new Date(from);
  to.setUTCMonth(to.getUTCMonth() + 1);
  return { from, to };
}
