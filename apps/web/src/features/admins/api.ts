import { api } from "../../lib/api";
import type { AdminAccount } from "./types";

export async function getAdmins() {
  const response = await api.get<AdminAccount[]>("/admins");
  return response.data;
}

export async function createAdmin(input: {
  name: string;
  username: string;
  password: string;
}) {
  const response = await api.post<AdminAccount>("/admins", input);
  return response.data;
}

export async function updateAdmin(
  id: number,
  input: { name?: string; isActive?: boolean },
) {
  const response = await api.patch<AdminAccount>(`/admins/${id}`, input);
  return response.data;
}

export async function resetAdminPassword(id: number, password: string) {
  await api.post(`/admins/${id}/reset-password`, { password });
}

export async function changeOwnPassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  await api.patch("/admins/me/password", input);
}
