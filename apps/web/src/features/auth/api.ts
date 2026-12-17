import { api } from "../../lib/api";
import type { Admin, LoginInput } from "./types";

export async function login(input: LoginInput) {
  const response = await api.post<Admin>("/auth/login", input);
  return response.data;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function getMe() {
  const response = await api.get<Admin>("/auth/me");
  return response.data;
}

// cuma nama, dipakai halaman login sebelum masuk
export async function getPublicCompanyName() {
  const response = await api.get<{ name: string | null }>(
    "/public/company-name",
  );
  return response.data.name;
}
