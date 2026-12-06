import { api } from "../../lib/api";

import type {
  CreateCustomerInput,
  Customer,
  CustomerListResponse,
  CustomerQuery,
  UpdateCustomerInput,
} from "./types";

export async function getCustomers(query: CustomerQuery) {
  const response = await api.get<CustomerListResponse>("/customers", {
    params: query,
  });
  return response.data;
}

export async function createCustomer(input: CreateCustomerInput) {
  const response = await api.post<Customer>("/customers", input);
  return response.data;
}

export async function updateCustomer(id: number, input: UpdateCustomerInput) {
  const response = await api.patch<Customer>(`/customers/${id}`, input);
  return response.data;
}
