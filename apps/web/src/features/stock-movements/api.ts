import { api } from "../../lib/api";
import type { ProductOption, StockCard, StockCardQuery } from "./types";

export async function getStockCard(productId: number, query: StockCardQuery) {
  const response = await api.get<StockCard>(
    `/products/${productId}/stock-movements`,
    { params: query },
  );
  return response.data;
}

export async function getProductOptions() {
  const response = await api.get<ProductOption[]>("/products", {
    params: { status: "all" },
  });
  return response.data;
}
