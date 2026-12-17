import { todayInJakarta } from "../../lib/dates";
import { formatDate } from "../../lib/format";
import type { SalesInvoice } from "./types";

type StatusColor = "default" | "info" | "success" | "warning" | "error";

function daysLate(dueDate: string) {
  const diff =
    new Date(todayInJakarta()).getTime() - new Date(dueDate).getTime();
  return Math.floor(diff / 86_400_000);
}

// urutan cek penting: batal → belum dikirim → lunas → telat → belum bayar
export function getInvoiceStatus(invoice: SalesInvoice): {
  label: string;
  color: StatusColor;
} {
  if (invoice.voidedAt) return { label: "Batal", color: "default" };
  if (invoice.status === "SCHEDULED")
    return { label: "Belum dikirim", color: "info" };
  if (invoice.paidAt) return { label: "Lunas", color: "success" };

  const late = daysLate(invoice.dueDate);
  if (late > 0) return { label: `Telat ${late} hari`, color: "error" };

  if (invoice.paymentMethod === "TUNAI")
    return { label: "COD · belum bayar", color: "warning" };
  return {
    label: `Tempo s/d ${formatDate(invoice.dueDate)}`,
    color: "warning",
  };
}

export function getPaymentLabel(invoice: SalesInvoice) {
  if (invoice.paymentMethod === "TEMPO")
    return `Tempo ${invoice.termDays} hari`;
  return invoice.paidAt ? "Lunas" : "COD";
}

export function getFulfillmentLabel(invoice: SalesInvoice) {
  if (invoice.isDropship) return "Supplier (dropship)";
  if (invoice.status === "SCHEDULED") return "Kirim nanti";
  return "Gudang";
}
