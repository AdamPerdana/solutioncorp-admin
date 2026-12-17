import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { Prisma } from "../../generated/prisma/client.js";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
  CreateOpeningPayableDto,
  CreateOpeningReceivableDto,
  OpeningBalancesDto,
} from "./dto/opening-balances.dto.js";

const ORDER = [{ date: "asc" as const }, { id: "asc" as const }];

// saldo awal dari sistem lama: tanpa item, jadi ga masuk laporan penjualan
@Injectable()
export class OpeningBalancesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<OpeningBalancesDto> {
    const [receivables, payables] = await Promise.all([
      this.prisma.salesInvoice.findMany({
        where: { isOpening: true },
        orderBy: ORDER,
        select: {
          id: true,
          number: true,
          customerName: true,
          date: true,
          dueDate: true,
          total: true,
          paidAt: true,
          voidedAt: true,
        },
      }),
      this.prisma.purchaseOrder.findMany({
        where: { isOpening: true },
        orderBy: ORDER,
        select: {
          id: true,
          number: true,
          supplierName: true,
          date: true,
          total: true,
          paidAt: true,
          voidedAt: true,
        },
      }),
    ]);
    return { receivables, payables };
  }

  async createReceivable(dto: CreateOpeningReceivableDto, adminId: number) {
    const date = checkDate(dto.date);
    const dueDate = new Date(dto.dueDate);
    if (dueDate < date) {
      throw new BadRequestException(
        "Jatuh tempo tidak boleh sebelum tanggal nota",
      );
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: dto.customerId },
    });
    if (!customer) throw new NotFoundException("Customer tidak ditemukan");

    return this.saveUnique(() =>
      this.prisma.salesInvoice.create({
        data: {
          number: dto.number.trim(),
          publicToken: randomBytes(16).toString("base64url"),
          status: "FINAL",
          isOpening: true,
          customerId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone,
          date,
          deliveredAt: new Date(),
          paymentMethod: "TEMPO",
          termDays: daysBetween(date, dueDate),
          dueDate,
          subtotal: dto.amount,
          total: dto.amount,
          createdById: adminId,
        },
        select: { id: true },
      }),
    );
  }

  async createPayable(dto: CreateOpeningPayableDto, adminId: number) {
    const date = checkDate(dto.date);
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: dto.supplierId },
    });
    if (!supplier) throw new NotFoundException("Supplier tidak ditemukan");

    return this.saveUnique(() =>
      this.prisma.purchaseOrder.create({
        data: {
          number: dto.number.trim(),
          supplierId: supplier.id,
          supplierName: supplier.name,
          date,
          paymentMethod: "TEMPO",
          isOpening: true,
          total: dto.amount,
          createdById: adminId,
        },
        select: { id: true },
      }),
    );
  }

  private async saveUnique<T>(save: () => Promise<T>) {
    try {
      return await save();
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Nomor nota sudah ada");
      }
      throw error;
    }
  }
}

function checkDate(value: string) {
  const date = new Date(value);
  if (date > todayInJakarta()) {
    throw new BadRequestException("Tanggal nota tidak boleh di masa depan");
  }
  return date;
}
