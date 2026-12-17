import { api } from "../../lib/api";
import type {
  MarketplaceCart,
  MarketplaceProduct,
  MarketplaceSupplier,
  SettledInvoice,
} from "./types";

export async function getCart() {
  const response = await api.get<MarketplaceCart>("/marketplace/cart");
  return response.data;
}

export async function addToCart(input: {
  productId: number;
  supplierId?: number;
  qty: number;
}) {
  const response = await api.post<MarketplaceCart>("/marketplace/cart", input);
  return response.data;
}

export async function updateCartLine(
  id: number,
  input: { qty?: number; price?: number },
) {
  const response = await api.patch<MarketplaceCart>(
    `/marketplace/cart/${id}`,
    input,
  );
  return response.data;
}

export async function removeCartLine(id: number) {
  const response = await api.delete<MarketplaceCart>(`/marketplace/cart/${id}`);
  return response.data;
}

export async function settleCart(date: string) {
  const response = await api.post<{ invoices: SettledInvoice[] }>(
    "/marketplace/settle",
    { date },
  );
  return response.data.invoices;
}

export async function getProductOptions() {
  const response = await api.get<MarketplaceProduct[]>("/products", {
    params: { status: "active" },
  });
  return response.data;
}

export async function getSupplierOptions() {
  const response = await api.get<{ data: MarketplaceSupplier[] }>(
    "/suppliers",
    { params: { status: "active", limit: 100 } },
  );
  return response.data.data;
}
