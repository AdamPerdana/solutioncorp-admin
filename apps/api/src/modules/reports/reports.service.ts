import { BadRequestException, Injectable } from "@nestjs/common";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
  AgingReportDto,
  AgingTableDto,
  InventoryValueDto,
  PeriodQueryDto,
  ProfitLossDto,
  SalesReportDto,
  SalesReportQueryDto,
  SalesRowDto,
} from "./dto/reports.dto.js";

const RECEIVABLE_LABELS = [
  "Belum jatuh tempo",
  "1–30 hari",
  "31–60 hari",
  "61–90 hari",
  "> 90 hari",
];
const PAYABLE_LABELS = ["0–30 hari", "31–60 hari", "61–90 hari", "> 90 hari"];

const ymd = (date: Date) => date.toISOString().slice(0, 10);

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async profitLoss(query: PeriodQueryDto): Promise<ProfitLossDto> {
    const { from, to } = period(query);
    const items = await this.saleItems(from, to);

    const revenue = { pos: 0, marketplace: 0, total: 0 };
    const cogs = { pos: 0, marketplace: 0, total: 0 };
    for (const item of items) {
      const channel =
        item.salesInvoice.channel === "MARKETPLACE" ? "marketplace" : "pos";
      revenue[channel] += item.subtotal;
      cogs[channel] += item.qty * (item.costPrice ?? 0);
    }
    revenue.total = revenue.pos + revenue.marketplace;
    cogs.total = cogs.pos + cogs.marketplace;

    const expenses = await this.prisma.expense.findMany({
      where: { voidedAt: null, date: { gte: from, lte: to } },
      select: { amount: true, category: { select: { name: true } } },
    });
    const byCategory = new Map<string, number>();
    for (const expense of expenses) {
      const name = expense.category.name;
      byCategory.set(name, (byCategory.get(name) ?? 0) + expense.amount);
    }
    const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
    const grossProfit = revenue.total - cogs.total;

    return {
      from: ymd(from),
      to: ymd(to),
      revenue,
      cogs,
      grossProfit,
      expenses: {
        byCategory: [...byCategory]
          .map(([name, total]) => ({ name, total }))
          .sort((a, b) => b.total - a.total),
        total: expenseTotal,
      },
      netProfit: grossProfit - expenseTotal,
    };
  }

  async sales(query: SalesReportQueryDto): Promise<SalesReportDto> {
    const { from, to } = period(query);
    const items = await this.saleItems(from, to);

    const rows = new Map<string, SalesRowDto>();
    for (const item of items) {
      const { key, name, detail } = groupOf(item, query.groupBy);
      const row = rows.get(key) ?? {
        key,
        name,
        detail,
        qty: 0,
        revenue: 0,
        cogs: 0,
        grossProfit: 0,
      };
      const cogs = item.qty * (item.costPrice ?? 0);
      row.qty += item.qty;
      row.revenue += item.subtotal;
      row.cogs += cogs;
      row.grossProfit += item.subtotal - cogs;
      rows.set(key, row);
    }

    const list = [...rows.values()].sort((a, b) => b.revenue - a.revenue);
    const sum = (field: "qty" | "revenue" | "cogs" | "grossProfit") =>
      list.reduce((total, row) => total + row[field], 0);

    return {
      from: ymd(from),
      to: ymd(to),
      groupBy: query.groupBy,
      rows: list,
      total: {
        qty: sum("qty"),
        revenue: sum("revenue"),
        cogs: sum("cogs"),
        grossProfit: sum("grossProfit"),
      },
    };
  }

  async aging(): Promise<AgingReportDto> {
    const today = todayInJakarta();

    const [invoices, orders] = await Promise.all([
      this.prisma.salesInvoice.findMany({
        where: { status: "FINAL", paidAt: null, voidedAt: null },
        select: { customerName: true, dueDate: true, total: true },
      }),
      this.prisma.purchaseOrder.findMany({
        where: { paidAt: null, voidedAt: null },
        select: { supplierName: true, date: true, total: true },
      }),
    ]);

    // piutang dari jatuh tempo, hutang dari tanggal PO
    const receivables = agingTable(
      RECEIVABLE_LABELS,
      invoices.map((invoice) => ({
        name: invoice.customerName,
        amount: invoice.total,
        bucket: receivableBucket(daysBetween(invoice.dueDate, today)),
      })),
    );
    const payables = agingTable(
      PAYABLE_LABELS,
      orders.map((order) => ({
        name: order.supplierName,
        amount: order.total,
        bucket: payableBucket(daysBetween(order.date, today)),
      })),
    );

    return { asOf: ymd(today), receivables, payables };
  }

  async inventoryValue(): Promise<InventoryValueDto> {
    const products = await this.prisma.product.findMany({
      where: { stock: { not: 0 } },
      select: {
        sku: true,
        name: true,
        stock: true,
        costPrice: true,
        isActive: true,
      },
    });

    const rows = products
      .map((product) => ({
        ...product,
        value: product.stock * product.costPrice,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      asOf: ymd(todayInJakarta()),
      rows,
      totalStock: rows.reduce((sum, row) => sum + row.stock, 0),
      totalValue: rows.reduce((sum, row) => sum + row.value, 0),
    };
  }

  // item penjualan terkirim & ga batal di periode itu (ongkir ga ikut)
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
        productId: true,
        sku: true,
        productName: true,
        qty: true,
        subtotal: true,
        costPrice: true,
        salesInvoice: {
          select: { channel: true, customerId: true, customerName: true },
        },
      },
    });
  }
}

export function period(query: PeriodQueryDto) {
  const today = todayInJakarta();
  const from = query.from
    ? new Date(query.from)
    : new Date(`${ymd(today).slice(0, 7)}-01`);
  const to = query.to ? new Date(query.to) : today;

  if (from > to) {
    throw new BadRequestException("Tanggal awal tidak boleh setelah akhir");
  }
  return { from, to };
}

type SaleItem = {
  productId: number;
  sku: string;
  productName: string;
  salesInvoice: {
    channel: string;
    customerId: number | null;
    customerName: string;
  };
};

function groupOf(item: SaleItem, groupBy: SalesReportQueryDto["groupBy"]) {
  if (groupBy === "customer") {
    const { customerId, customerName } = item.salesInvoice;
    return {
      key: customerId ? `id:${customerId}` : `name:${customerName}`,
      name: customerName,
      detail: null,
    };
  }
  if (groupBy === "channel") {
    const marketplace = item.salesInvoice.channel === "MARKETPLACE";
    return {
      key: item.salesInvoice.channel,
      name: marketplace ? "Marketplace" : "POS",
      detail: null,
    };
  }
  return {
    key: String(item.productId),
    name: item.productName,
    detail: item.sku,
  };
}

export function receivableBucket(daysOverdue: number) {
  if (daysOverdue <= 0) return 0;
  if (daysOverdue <= 30) return 1;
  if (daysOverdue <= 60) return 2;
  if (daysOverdue <= 90) return 3;
  return 4;
}

export function payableBucket(age: number) {
  if (age <= 30) return 0;
  if (age <= 60) return 1;
  if (age <= 90) return 2;
  return 3;
}

function agingTable(
  labels: string[],
  entries: { name: string; amount: number; bucket: number }[],
): AgingTableDto {
  const rows = new Map<string, number[]>();
  for (const entry of entries) {
    const buckets = rows.get(entry.name) ?? labels.map(() => 0);
    buckets[entry.bucket] += entry.amount;
    rows.set(entry.name, buckets);
  }

  const list = [...rows]
    .map(([name, buckets]) => ({
      name,
      buckets,
      total: buckets.reduce((sum, value) => sum + value, 0),
    }))
    .sort((a, b) => b.total - a.total);
  const totals = labels.map((_, index) =>
    list.reduce((sum, row) => sum + row.buckets[index], 0),
  );

  return {
    labels,
    rows: list,
    totals,
    total: totals.reduce((sum, value) => sum + value, 0),
  };
}
