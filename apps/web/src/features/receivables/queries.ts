import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getReceivables, payInvoice } from "./api";
import type { ReceivableType } from "./types";

export function useReceivables(type: ReceivableType) {
  return useQuery({
    queryKey: ["receivables", type],
    queryFn: () => getReceivables(type),
    placeholderData: keepPreviousData,
  });
}

// lunas → piutang & daftar penjualan ikut berubah
export function usePayInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, date }: { id: number; date: string }) =>
      payInvoice(id, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["receivables"] });
      queryClient.invalidateQueries({ queryKey: ["sales-invoices"] });
    },
  });
}
