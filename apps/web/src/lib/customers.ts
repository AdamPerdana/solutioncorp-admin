import { api } from "./api";

export type CustomerInput = {
  name: string;
  phone: string;
  address: string;
  defaultTermDays: number;
};

// bentuk minimal customer, cocok buat menu Customer, POS, dan Proforma
export type SavedCustomer = CustomerInput & { id: number };

// id null = tambah, ada id = edit
export async function saveCustomer(id: number | null, input: CustomerInput) {
  const response = id
    ? await api.patch<SavedCustomer>(`/customers/${id}`, input)
    : await api.post<SavedCustomer>("/customers", input);
  return response.data;
}
