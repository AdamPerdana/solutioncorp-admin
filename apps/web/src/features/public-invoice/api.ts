import { api } from "../../lib/api";
import type { PublicInvoice } from "./types";

export async function getPublicInvoice(token: string) {
  const response = await api.get<PublicInvoice>(`/public/invoices/${token}`);
  return response.data;
}

export function publicPdfUrl(token: string, download = false) {
  const url = `${api.defaults.baseURL}/public/invoices/${token}/pdf`;
  return download ? `${url}?download=1` : url;
}

// "INV/20261214/161014" + "Customer A" → "INV-20261214-161014 Customer A.pdf"
export function pdfFileName(invoice: PublicInvoice) {
  return `${invoice.number.replaceAll("/", "-")} ${invoice.customerName}.pdf`;
}
