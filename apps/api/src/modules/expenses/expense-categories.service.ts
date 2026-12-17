import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
  CreateExpenseCategoryDto,
  UpdateExpenseCategoryDto,
} from "./dto/expense-category.dto.js";

@Injectable()
export class ExpenseCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(status: "active" | "all") {
    return this.prisma.expenseCategory.findMany({
      where: status === "active" ? { isActive: true } : {},
      orderBy: { name: "asc" },
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.expenseCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException("Kategori tidak ditemukan");
    return category;
  }

  async create(dto: CreateExpenseCategoryDto) {
    try {
      return await this.prisma.expenseCategory.create({
        data: { name: dto.name.trim() },
      });
    } catch (error) {
      throw toConflict(error);
    }
  }

  async update(id: number, dto: UpdateExpenseCategoryDto) {
    await this.findOne(id);
    try {
      return await this.prisma.expenseCategory.update({
        where: { id },
        data: { name: dto.name?.trim(), isActive: dto.isActive },
      });
    } catch (error) {
      throw toConflict(error);
    }
  }
}

function toConflict(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return new ConflictException("Nama kategori sudah dipakai");
  }
  return error;
}
