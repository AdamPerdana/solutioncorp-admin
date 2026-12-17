import { Injectable } from "@nestjs/common";
import { daysBetween, todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { ReceivableType } from "./dto/query-receivables.dto.js";
import type {
  ReceivableCustomerDto,
  ReceivableInvoiceDto,
  ReceivablesResponseDto,
} from "./dto/receivables-response.dto.js";

// 1 invoice + data customer-nya, sebelum dikelompokkan
type Row = {
  customerId: number | null;
  customerName: string;
  phone: string | null;
  invoice: ReceivableInvoiceDto;
};

@Injectable()
export class ReceivablesService {
  constructor(private readonly prisma: PrismaService) {}

  // piutang = invoice terkirim, belum lunas, ga batal; dikelompokkan per customer
  async findAll(type: ReceivableType): Promise<ReceivablesResponseDto> {
    const today = todayInJakarta();

    const invoices = await this.prisma.salesInvoice.findMany({
      where: { status: "FINAL", paidAt: null, voidedAt: null },
      orderBy: [{ dueDate: "asc" }, { id: "asc" }],
      select: {
        id: true,
        number: true,
        publicToken: true,
        date: true,
        dueDate: true,
        paymentMethod: true,
        termDays: true,
        total: true,
        customerId: true,
        customerName: true,
        customerPhone: true,
        customer: { select: { phone: true } },
      },
    });

    const rows: Row[] = invoices.map((invoice) => {
      const late = daysBetween(invoice.dueDate, today);

      return {
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        phone: invoice.customer?.phone ?? invoice.customerPhone,
        invoice: {
          id: invoice.id,
          number: invoice.number ?? "",
          publicToken: invoice.publicToken,
          date: invoice.date,
          dueDate: invoice.dueDate,
          paymentMethod: invoice.paymentMethod,
          termDays: invoice.termDays,
          total: invoice.total,
          isDue: late >= 0,
          daysOverdue: Math.max(late, 0),
        },
      };
    });

    // ringkasan dari SEMUA piutang, daftar customer ikut filter
    const overdue = rows.filter((row) => row.invoice.daysOverdue > 0);
    const summary = {
      total: sumTotal(rows),
      overdueTotal: sumTotal(overdue),
      customerCount: new Set(rows.map(groupKey)).size,
      invoiceCount: rows.length,
      overdueCount: overdue.length,
    };

    const filtered = rows.filter((row) => matchesType(row.invoice, type));
    return { summary, customers: groupByCustomer(filtered) };
  }
}

function matchesType(invoice: ReceivableInvoiceDto, type: ReceivableType) {
  if (type === "overdue") return invoice.daysOverdue > 0;
  if (type === "term") return invoice.paymentMethod === "TEMPO";
  if (type === "cod") return invoice.paymentMethod === "TUNAI";
  return true;
}

function sumTotal(rows: Row[]) {
  return rows.reduce((total, row) => total + row.invoice.total, 0);
}

// customer marketplace ga punya id → kelompokkan pakai nama
function groupKey(row: Row) {
  return row.customerId !== null
    ? `id:${row.customerId}`
    : `name:${row.customerName}`;
}

//yang ada telat paling atas, lalu total terbesar
function groupByCustomer(rows: Row[]): ReceivableCustomerDto[] {
  const groups = new Map<string, ReceivableCustomerDto>();

  for (const row of rows) {
    const key = groupKey(row);
    let group = groups.get(key);

    if (!group) {
      group = {
        customerId: row.customerId,
        customerName: row.customerName,
        phone: row.phone,
        total: 0,
        overdueTotal: 0,
        invoices: [],
      };
      groups.set(key, group);
    }

    group.invoices.push(row.invoice);
    group.total += row.invoice.total;
    if (row.invoice.daysOverdue > 0) group.overdueTotal += row.invoice.total;
  }

  return [...groups.values()].sort((a, b) => {
    const aLate = a.overdueTotal > 0 ? 1 : 0;
    const bLate = b.overdueTotal > 0 ? 1 : 0;
    if (aLate !== bLate) return bLate - aLate;
    return b.total - a.total;
  });
}
