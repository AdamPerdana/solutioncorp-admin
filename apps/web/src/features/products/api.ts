import { api } from "../../lib/api";
import type { Product, ProductQuery } from "./types";

export async function getProducts(query: ProductQuery) {
  const response = await api.get<Product[]>("/products", { params: query });
  return response.data;
}