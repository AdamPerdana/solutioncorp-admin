import type { DeliverInput } from "../../components/DeliverInvoiceDialog";
import { api } from "../../lib/api";
import type { DeliveriesCount, DeliveriesResponse } from "./types";

export async function getDeliveries() {
  const response = await api.get<DeliveriesResponse>("/deliveries");
  return response.data;
}

export async function getDeliveriesCount() {
  const response = await api.get<DeliveriesCount>("/deliveries/count");
  return response.data;
}

// endpoint-nya punya penjualan, dipanggil dari sini juga
export async function deliverOrder(id: number, input: DeliverInput) {
  await api.post(`/sales-invoices/${id}/deliver`, input);
}
