import { api } from "../../lib/api";
import type {
  CreateProductInput,
  Product,
  ProductQuery,
  UpdateProductInput,
} from "./types";

export async function getProducts(query: ProductQuery) {
  const response = await api.get<Product[]>("/products", { params: query });
  return response.data;
}

export async function createProduct(input: CreateProductInput) {
  const response = await api.post<Product>("/products", input);
  return response.data;
}

export async function updateProduct(id: number, input: UpdateProductInput) {
  const response = await api.patch<Product>(`/products/${id}`, input);
  return response.data;
}
