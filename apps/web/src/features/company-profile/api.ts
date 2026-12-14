import { api } from "../../lib/api";
import type { CompanyProfile, CompanyProfileInput } from "./types";

//kalo belum pernah di isi return null
export async function getCompanyProfile() {
  const response = await api.get<CompanyProfile | "">("/company-profile");
  return response.data || null;
}

export async function updateCompanyProfile(input: CompanyProfileInput) {
  const response = await api.put<CompanyProfile>("/company-profile", input);
  return response.data;
}
