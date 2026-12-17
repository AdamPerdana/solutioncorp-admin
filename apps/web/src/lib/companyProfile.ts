import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

// cukup yang dipakai di pesan WA, PDF, dan tagihan
export type CompanyProfileSummary = {
  name: string;
  phone: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};

// belum diisi → server kirim kosong → null
async function getCompanyProfile() {
  const response = await api.get<CompanyProfileSummary | "">(
    "/company-profile",
  );
  return response.data || null;
}

// queryKey sama dengan halaman Pengaturan → simpan di sana, ikut terbaru di sini
export function useCompanyProfile() {
  return useQuery({
    queryKey: ["company-profile"],
    queryFn: getCompanyProfile,
  });
}

export const DEFAULT_APP_NAME = "Dashboard Admin";

// nama di sidebar & header, profil kosong → nama default
export function useCompanyName() {
  const { data } = useCompanyProfile();
  return data?.name || DEFAULT_APP_NAME;
}
