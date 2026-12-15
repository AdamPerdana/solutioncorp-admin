import { formatRupiah } from "../../lib/format";
import type { SalesInvoice } from "./types";

// "28 Desember 2026"
function longDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function publicInvoiceUrl(token: string) {
  return `${window.location.origin}/i/${token}`;
}

function paymentLine(invoice: SalesInvoice) {
  if (invoice.paidAt) return "Status: LUNAS";
  if (invoice.paymentMethod === "TEMPO") {
    return `Jatuh tempo: ${longDate(invoice.dueDate)}`;
  }
  return "Pembayaran: saat barang sampai";
}

// pesan "Kirim link"
export function linkMessage(invoice: SalesInvoice, companyName: string) {
  return [
    `Halo ${invoice.customerName},`,
    "Berikut invoice pesanan Anda:",
    "",
    `No: ${invoice.number}`,
    `Total: ${formatRupiah(invoice.total)}`,
    paymentLine(invoice),
    "",
    "Lihat & unduh invoice:",
    publicInvoiceUrl(invoice.publicToken),
    "",
    "Terima kasih,",
    companyName,
  ].join("\n");
}

// pesan singkat file PDF
export function pdfMessage(invoice: SalesInvoice) {
  return `Halo ${invoice.customerName}, berikut invoice ${invoice.number} (${formatRupiah(invoice.total)}). File PDF terlampir.`;
}

// "INV/20261214/161014" + "Customer A" → "INV-20261214-161014 Customer A.pdf"
export function invoicePdfFileName(invoice: SalesInvoice) {
  return `${invoice.number!.replaceAll("/", "-")} ${invoice.customerName}.pdf`;
}
