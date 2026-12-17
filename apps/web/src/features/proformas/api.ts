import { isAxiosError } from "axios";
import { api } from "../../lib/api";
import type {
  ProformaCustomerOption,
  ProformaInput,
  ProformaProductOption,
} from "./types";

export async function getCustomerOptions() {
  const response = await api.get<{ data: ProformaCustomerOption[] }>(
    "/customers",
    { params: { status: "active", limit: 100 } },
  );
  return response.data.data;
}

export async function getProductOptions() {
  const response = await api.get<ProformaProductOption[]>("/products", {
    params: { status: "active" },
  });
  return response.data;
}

// balasannya file PDF; kalau error, isinya JSON yang perlu dibaca dulu
export async function createProformaPdf(input: ProformaInput) {
  try {
    const response = await api.post<Blob>("/proformas/pdf", input, {
      responseType: "blob",
    });
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        // bukan JSON, biarkan
      }
    }
    throw error;
  }
}
