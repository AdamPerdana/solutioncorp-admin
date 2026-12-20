import { Injectable } from "@nestjs/common";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { PeriodQueryDto } from "../reports/dto/reports.dto.js";
import { period, ReportsService } from "../reports/reports.service.js";
import type {
  DashboardChannelDto,
  DashboardDto,
  DashboardPointDto,
  DashboardTasksDto,
} from "./dto/dashboard.dto.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const TOP = 5;
// lebih dari ini grafiknya per bulan
const MAX_DAILY_POINTS = 62;

const ymd = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * DAY_MS);

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reportsService: ReportsService,
  ) {}

  async overview(query: PeriodQueryDto): Promise<DashboardDto> {
    const { from, to } = period(query);
    const prev = previousPeriod(from, to);

    const [current, before, products, customers, channels, series] =
      await Promise.all([
        this.summary(ymd(from), ymd(to)),
        this.summary(ymd(prev.from), ymd(prev.to)),
        this.reportsService.sales({
          from: query.from,
          to: query.to,
          groupBy: "product",
        }),
        this.reportsService.sales({
          from: query.from,
          to: query.to,
          groupBy: "customer",
        }),
        this.channels(from, to),
        this.series(from, to),
      ]);

    const top = (rows: typeof products.rows) =>
      rows.slice(0, TOP).map((row) => ({
        name: row.name,
        detail: row.detail,
        qty: row.qty,
        revenue: row.revenue,
        grossProfit: row.grossProfit,
      }));

    return {
      from: ymd(from),
      to: ymd(to),
      summary: current,
      previous: { ...before, from: ymd(prev.from), to: ymd(prev.to) },
      channels,
      series,
      topProducts: top(products.rows),
      // rekap marketplace bukan pelanggan
      topCustomers: top(
        customers.rows.filter((row) => row.key !== "name:Marketplace"),
      ),
    };
  }

  // selalu kondisi hari ini, ga ikut periode
  async tasks(): Promise<DashboardTasksDto> {
    const today = todayInJakarta();
    const tomorrow = addDays(today, 1);
    const pending = { status: "SCHEDULED" as const, voidedAt: null };

    const [late, todayCount, due, products, cart] = await Promise.all([
      this.prisma.salesInvoice.count({
        where: { ...pending, date: { lt: today } },
      }),
      this.prisma.salesInvoice.count({
        where: { ...pending, date: { gte: today, lt: tomorrow } },
      }),
      this.prisma.salesInvoice.aggregate({
        where: {
          status: "FINAL",
          paidAt: null,
          voidedAt: null,
          dueDate: { lte: today },
        },
        _count: true,
        _sum: { total: true },
      }),
      this.prisma.product.findMany({
        where: { isActive: true, minStock: { gt: 0 } },
        select: {
          id: true,
          sku: true,
          name: true,
          stock: true,
          minStock: true,
        },
        orderBy: { stock: "asc" },
      }),
      this.prisma.marketplaceCartLine.aggregate({ _sum: { qty: true } }),
    ]);

    return {
      lateDeliveries: late,
      todayDeliveries: todayCount,
      dueReceivables: { count: due._count, total: due._sum.total ?? 0 },
      lowStock: products.filter((product) => product.stock < product.minStock),
      marketplaceCartQty: cart._sum.qty ?? 0,
    };
  }

  private async summary(from: string, to: string) {
    const result = await this.reportsService.profitLoss({ from, to });
    return {
      revenue: result.revenue.total,
      grossProfit: result.grossProfit,
      expenses: result.expenses.total,
      netProfit: result.netProfit,
    };
  }

  private async channels(from: Date, to: Date): Promise<DashboardChannelDto[]> {
    const items = await this.saleItems(from, to);
    const result = new Map<
      string,
      DashboardChannelDto & { ids: Set<number> }
    >();

    for (const item of items) {
      const channel = item.salesInvoice.channel;
      const row = result.get(channel) ?? {
        channel,
        count: 0,
        qty: 0,
        revenue: 0,
        grossProfit: 0,
        ids: new Set<number>(),
      };
      row.ids.add(item.salesInvoiceId);
      row.qty += item.qty;
      row.revenue += item.subtotal;
      row.grossProfit += item.subtotal - item.qty * (item.costPrice ?? 0);
      result.set(channel, row);
    }

    return (["POS", "MARKETPLACE"] as const).map((channel) => {
      const row = result.get(channel);
      return {
        channel,
        count: row?.ids.size ?? 0,
        qty: row?.qty ?? 0,
        revenue: row?.revenue ?? 0,
        grossProfit: row?.grossProfit ?? 0,
      };
    });
  }

  // periode pendek tetap minimal 7 hari biar ada pembanding
  private async series(from: Date, to: Date) {
    const start = daysBetween(from, to) < 6 ? addDays(to, -6) : from;
    const unit: "day" | "month" =
      daysBetween(start, to) + 1 > MAX_DAILY_POINTS ? "month" : "day";
    const keyOf = (date: Date) =>
      unit === "day" ? ymd(date) : ymd(date).slice(0, 7);

    const points = new Map<string, DashboardPointDto>();
    for (let day = start; day <= to; day = addDays(day, 1)) {
      const key = keyOf(day);
      if (!points.has(key)) points.set(key, { key, pos: 0, marketplace: 0 });
    }

    for (const item of await this.saleItems(start, to)) {
      const point = points.get(keyOf(item.salesInvoice.date));
      if (!point) continue;
      if (item.salesInvoice.channel === "MARKETPLACE") {
        point.marketplace += item.subtotal;
      } else {
        point.pos += item.subtotal;
      }
    }

    return { unit, points: [...points.values()] };
  }

  private saleItems(from: Date, to: Date) {
    return this.prisma.salesInvoiceItem.findMany({
      where: {
        salesInvoice: {
          status: "FINAL",
          voidedAt: null,
          date: { gte: from, lte: to },
        },
      },
      select: {
        salesInvoiceId: true,
        qty: true,
        subtotal: true,
        costPrice: true,
        salesInvoice: { select: { channel: true, date: true } },
      },
    });
  }
}

// bulan berjalan dibanding tanggal yang sama bulan lalu,
// selain itu dibanding rentang sepanjang itu tepat sebelumnya
export function previousPeriod(from: Date, to: Date) {
  const sameMonth = ymd(from).slice(0, 7) === ymd(to).slice(0, 7);
  if (from.getUTCDate() === 1 && sameMonth) {
    const prevFrom = new Date(from);
    prevFrom.setUTCMonth(prevFrom.getUTCMonth() - 1);
    const lastDay = addDays(from, -1).getUTCDate();
    const prevTo = new Date(prevFrom);
    prevTo.setUTCDate(Math.min(to.getUTCDate(), lastDay));
    return { from: prevFrom, to: prevTo };
  }

  const length = daysBetween(from, to) + 1;
  const prevTo = addDays(from, -1);
  return { from: addDays(prevTo, -(length - 1)), to: prevTo };
}
