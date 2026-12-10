import { api } from "../../lib/api";
import type {
  CreateStockAdjustmentInput,
  OpnameProduct,
  ProductOption,
  StockAdjustmentResult,
  StockCard,
  StockCardQuery,
} from "./types";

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

export async function getOpnameProducts() {
  const response = await api.get<OpnameProduct[]>("/products", {
    params: { status: "active" },
  });
  return response.data;
}

export async function createStockAdjustment(input: CreateStockAdjustmentInput) {
  const response = await api.post<StockAdjustmentResult>(
    "/stock-adjustments",
    input,
  );
  return response.data;
}
