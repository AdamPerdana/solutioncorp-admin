import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { getPublicInvoice } from "./api";

export function usePublicInvoice(token: string) {
  return useQuery({
    queryKey: ["public-invoice", token],
    queryFn: () => getPublicInvoice(token),
    retry: (count, error) => {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      return status !== 404 && status !== 410 && count < 2;
    },
    refetchOnWindowFocus: false,
  });
}
