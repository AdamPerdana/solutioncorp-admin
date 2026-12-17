import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { PayPayablesDto } from "./dto/pay-payables.dto.js";
import type {
  PayableOrderDto,
  PayablesResponseDto,
  PayableSupplierDto,
} from "./dto/payables-response.dto.js";

// umur hutang di atas ini ditandai kuning
export const OLD_PAYABLE_DAYS = 30;

// belum lunas & ga batal
const OPEN = {
  paidAt: null,
  voidedAt: null,
} satisfies Prisma.PurchaseOrderWhereInput;

@Injectable()
export class PayablesService {
  constructor(private readonly prisma: PrismaService) {}

  // hutang = PO belum lunas & ga batal, dikelompokkan per supplier
  async findAll(): Promise<PayablesResponseDto> {
    const today = todayInJakarta();

    const orders = await this.prisma.purchaseOrder.findMany({
      where: OPEN,
      orderBy: [{ date: "asc" }, { id: "asc" }],
      select: {
        id: true,
        number: true,
        date: true,
        total: true,
        isDropship: true,
        paymentQueuedAt: true,
        supplierId: true,
        supplierName: true,
        supplier: { select: { bankAccount: true } },
        salesInvoice: { select: { customerName: true } },
      },
    });

    const groups = new Map<number, PayableSupplierDto>();

    for (const order of orders) {
      const item: PayableOrderDto = {
        id: order.id,
        number: order.number,
        date: order.date,
        total: order.total,
        ageDays: Math.max(daysBetween(order.date, today), 0),
        isDropship: order.isDropship,
        dropshipCustomerName: order.salesInvoice?.customerName ?? null,
        paymentQueuedAt: order.paymentQueuedAt,
      };

      let group = groups.get(order.supplierId);
      if (!group) {
        group = {
          supplierId: order.supplierId,
          supplierName: order.supplierName,
          bankAccount: order.supplier.bankAccount,
          total: 0,
          oldestAgeDays: 0,
          orders: [],
        };
        groups.set(order.supplierId, group);
      }

      group.orders.push(item);
      group.total += item.total;
      group.oldestAgeDays = Math.max(group.oldestAgeDays, item.ageDays);
    }

    const all = [...groups.values()].flatMap((group) => group.orders);
    const queued = all.filter((order) => order.paymentQueuedAt !== null);
    const old = all.filter((order) => order.ageDays > OLD_PAYABLE_DAYS);

    return {
      summary: {
        total: sumTotal(all),
        supplierCount: groups.size,
        orderCount: all.length,
        queuedTotal: sumTotal(queued),
        queuedCount: queued.length,
        oldTotal: sumTotal(old),
        oldCount: old.length,
      },
      // supplier dengan PO paling lama di atas
      suppliers: [...groups.values()].sort(
        (a, b) => b.oldestAgeDays - a.oldestAgeDays,
      ),
    };
  }

  // masuk daftar transfer (Diproses)
  async process(ids: number[]) {
    await this.assertAll(ids, { ...OPEN, paymentQueuedAt: null });

    const { count } = await this.prisma.purchaseOrder.updateMany({
      where: { id: { in: ids }, ...OPEN, paymentQueuedAt: null },
      data: { paymentQueuedAt: new Date() },
    });
    return { count };
  }

  // batal proses → balik ke Belum dibayar
  async unprocess(ids: number[]) {
    await this.assertAll(ids, { ...OPEN, paymentQueuedAt: { not: null } });

    const { count } = await this.prisma.purchaseOrder.updateMany({
      where: { id: { in: ids }, ...OPEN, paymentQueuedAt: { not: null } },
      data: { paymentQueuedAt: null },
    });
    return { count };
  }

  // tandai lunas sekaligus, 1 tanggal bayar
  async pay(dto: PayPayablesDto) {
    const orders = await this.assertAll(dto.ids, OPEN);

    const today = todayInJakarta();
    const date = dto.date ? new Date(dto.date) : today;

    if (date > today) {
      throw new BadRequestException("Tanggal bayar tidak boleh di masa depan");
    }
    const tooEarly = orders.find((order) => date < order.date);
    if (tooEarly) {
      throw new BadRequestException(
        `Tanggal bayar tidak boleh sebelum tanggal ${tooEarly.number}`,
      );
    }

    // hari ini → jam sekarang, tanggal lain → tanggalnya saja
    const paidAt = date.getTime() === today.getTime() ? new Date() : date;

    const { count } = await this.prisma.purchaseOrder.updateMany({
      where: { id: { in: dto.ids }, ...OPEN },
      data: { paidAt },
    });
    return { count };
  }

  // semua id harus ada & masih sesuai syarat, kalau ada yang ga → tolak semua
  private async assertAll(
    ids: number[],
    where: Prisma.PurchaseOrderWhereInput,
  ) {
    const orders = await this.prisma.purchaseOrder.findMany({
      where: { id: { in: ids }, ...where },
      select: { id: true, number: true, date: true },
    });

    if (orders.length !== ids.length) {
      throw new ConflictException(
        "Ada PO yang sudah lunas, batal, atau statusnya berubah. Muat ulang halaman.",
      );
    }
    return orders;
  }
}

function sumTotal(orders: PayableOrderDto[]) {
  return orders.reduce((total, order) => total + order.total, 0);
}
