import { api } from "./api";
import { formatRupiah } from "./format";

// data invoice minimal buat link, PDF, dan pesan WA
export type ShareableInvoice = {
  id: number;
  number: string | null;
  publicToken: string;
  customerName: string;
  total: number;
  paymentMethod: "TUNAI" | "TEMPO";
  dueDate: string;
  paidAt: string | null;
  voidedAt: string | null;
};

// "28 Desember 2026"
export function longDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

// PDF versi admin (butuh login)
export function invoicePdfUrl(id: number) {
  return `${api.defaults.baseURL}/sales-invoices/${id}/pdf`;
}

// link publik buat customer
export function publicInvoiceUrl(token: string) {
  return `${window.location.origin}/i/${token}`;
}

function paymentLine(invoice: ShareableInvoice) {
  if (invoice.paidAt) return "Status: LUNAS";
  if (invoice.paymentMethod === "TEMPO") {
    return `Jatuh tempo: ${longDate(invoice.dueDate)}`;
  }
  return "Pembayaran: saat barang sampai";
}

// pesan "Kirim link"
export function linkMessage(invoice: ShareableInvoice, companyName: string) {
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

// pesan singkat yang menemani file PDF
export function pdfMessage(invoice: ShareableInvoice) {
  return `Halo ${invoice.customerName}, berikut invoice ${invoice.number} (${formatRupiah(invoice.total)}). File PDF terlampir.`;
}

// "INV/20261214/161014" + "Customer A" → "INV-20261214-161014 Customer A.pdf"
export function invoicePdfFileName(invoice: ShareableInvoice) {
  return `${invoice.number!.replaceAll("/", "-")} ${invoice.customerName}.pdf`;
}
