import { api } from "../../lib/api";
import type { ReceivablesResponse, ReceivableType } from "./types";

export async function getReceivables(type: ReceivableType) {
  const response = await api.get<ReceivablesResponse>("/receivables", {
    params: { type },
  });
  return response.data;
}

export async function payInvoice(id: number, date: string) {
  await api.post(`/sales-invoices/${id}/pay`, { date });
}
