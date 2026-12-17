import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export type CompanyProfileSummary = {
  name: string;
  phone: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};

async function getCompanyProfile() {
  const response = await api.get<CompanyProfileSummary | "">(
    "/company-profile",
  );
  return response.data || null;
}

export function useCompanyProfile() {
  return useQuery({
    queryKey: ["company-profile"],
    queryFn: getCompanyProfile,
  });
}
