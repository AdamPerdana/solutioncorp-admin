import { Injectable } from "@nestjs/common";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
  DeliveriesCountDto,
  DeliveriesResponseDto,
  DeliveryGroup,
  DeliveryOrderDto,
} from "./dto/deliveries-response.dto.js";

// pesanan kirim nanti yang belum terkirim & ga batal
const PENDING = { status: "SCHEDULED", voidedAt: null } as const;

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class DeliveriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<DeliveriesResponseDto> {
    const today = todayInJakarta();

    const invoices = await this.prisma.salesInvoice.findMany({
      where: PENDING,
      orderBy: [{ date: "asc" }, { id: "asc" }],
      select: {
        id: true,
        date: true,
        customerId: true,
        customerName: true,
        shippingAddress: true,
        customer: { select: { address: true } },
        paymentMethod: true,
        termDays: true,
        paidAt: true,
        total: true,
        items: {
          orderBy: { id: "asc" },
          select: { sku: true, productName: true, qty: true },
        },
      },
    });

    const orders: DeliveryOrderDto[] = invoices.map((invoice) => {
      const diff = daysBetween(today, invoice.date);

      return {
        id: invoice.id,
        date: invoice.date,
        group: groupOf(diff),
        daysLate: Math.max(-diff, 0),
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        shippingAddress: invoice.shippingAddress,
        customerAddress: invoice.customer?.address ?? null,
        paymentMethod: invoice.paymentMethod,
        termDays: invoice.termDays,
        isPaid: invoice.paidAt !== null,
        total: invoice.total,
        items: invoice.items,
      };
    });

    const summary = { overdue: 0, today: 0, tomorrow: 0, later: 0 };
    for (const order of orders) summary[order.group] += 1;

    return { summary, orders };
  }

  // cuma hitung, dipanggil sidebar di setiap halaman
  async count(): Promise<DeliveriesCountDto> {
    const today = todayInJakarta();
    const tomorrow = new Date(today.getTime() + DAY_MS);

    const [overdue, todayCount] = await Promise.all([
      this.prisma.salesInvoice.count({
        where: { ...PENDING, date: { lt: today } },
      }),
      this.prisma.salesInvoice.count({
        where: { ...PENDING, date: { gte: today, lt: tomorrow } },
      }),
    ]);

    return { overdue, today: todayCount };
  }
}

// diff = rencana kirim - hari ini
function groupOf(diff: number): DeliveryGroup {
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  return "later";
}
