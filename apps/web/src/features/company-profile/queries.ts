import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCompanyProfile, updateCompanyProfile } from "./api";
import type { CompanyProfileInput } from "./types";

export function useCompanyProfile() {
  return useQuery({
    queryKey: ["company-profile"],
    queryFn: getCompanyProfile,
  });
}

// hasil simpan langsung ditaruh di cache, ga perlu fetch ulang
export function useUpdateCompanyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CompanyProfileInput) => updateCompanyProfile(input),
    onSuccess: (saved) => {
      queryClient.setQueryData(["company-profile"], saved);
    },
  });
}
