import { api } from "../../lib/api";

import type {
  CreateSupplierInput,
  Supplier,
  SupplierListResponse,
  SupplierQuery,
  UpdateSupplierInput,
} from "./types";

export async function getSuppliers(query: SupplierQuery) {
  const response = await api.get<SupplierListResponse>("/suppliers", {
    params: query,
  });
  return response.data;
}

export async function createSupplier(input: CreateSupplierInput) {
  const response = await api.post<Supplier>("/suppliers", input);
  return response.data;
}

export async function updateSupplier(id: number, input: UpdateSupplierInput) {
  const response = await api.patch<Supplier>(`/suppliers/${id}`, input);
  return response.data;
}
