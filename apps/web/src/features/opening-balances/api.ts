import { api } from "../../lib/api";
import type { OpeningBalances, Option } from "./types";

export async function getOpeningBalances() {
  const response = await api.get<OpeningBalances>("/opening-balances");
  return response.data;
}

export async function createOpeningReceivable(input: {
  customerId: number;
  number: string;
  date: string;
  dueDate: string;
  amount: number;
}) {
  await api.post("/opening-balances/receivables", input);
}

export async function createOpeningPayable(input: {
  supplierId: number;
  number: string;
  date: string;
  amount: number;
}) {
  await api.post("/opening-balances/payables", input);
}

export async function getCustomerOptions() {
  const response = await api.get<{ data: Option[] }>("/customers", {
    params: { status: "active", limit: 100 },
  });
  return response.data.data;
}

export async function getSupplierOptions() {
  const response = await api.get<{ data: Option[] }>("/suppliers", {
    params: { status: "active", limit: 100 },
  });
  return response.data.data;
}
