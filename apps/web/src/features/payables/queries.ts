import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPayables,
  payPayables,
  processPayables,
  unprocessPayables,
} from "./api";

export function usePayables() {
  return useQuery({
    queryKey: ["payables"],
    queryFn: getPayables,
  });
}

// proses / batal proses / lunas → hutang & daftar PO ikut berubah
function useInvalidatePayables() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["payables"] });
    queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
  };
}

export function useProcessPayables() {
  const invalidate = useInvalidatePayables();

  return useMutation({
    mutationFn: (ids: number[]) => processPayables(ids),
    onSuccess: invalidate,
  });
}

export function useUnprocessPayables() {
  const invalidate = useInvalidatePayables();

  return useMutation({
    mutationFn: (ids: number[]) => unprocessPayables(ids),
    onSuccess: invalidate,
  });
}

export function usePayPayables() {
  const invalidate = useInvalidatePayables();

  return useMutation({
    mutationFn: ({ ids, date }: { ids: number[]; date: string }) =>
      payPayables(ids, date),
    onSuccess: invalidate,
  });
}
