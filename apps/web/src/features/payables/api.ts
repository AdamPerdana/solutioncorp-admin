import { api } from "../../lib/api";
import type { PayablesResponse } from "./types";

export async function getPayables() {
  const response = await api.get<PayablesResponse>("/payables");
  return response.data;
}

export async function processPayables(ids: number[]) {
  await api.post("/payables/process", { ids });
}

export async function unprocessPayables(ids: number[]) {
  await api.post("/payables/unprocess", { ids });
}

export async function payPayables(ids: number[], date: string) {
  await api.post("/payables/pay", { ids, date });
}
