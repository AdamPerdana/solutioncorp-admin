import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOpeningPayable,
  createOpeningReceivable,
  getCustomerOptions,
  getOpeningBalances,
  getSupplierOptions,
} from "./api";

export function useOpeningBalances() {
  return useQuery({
    queryKey: ["opening-balances"],
    queryFn: getOpeningBalances,
  });
}

export function useOpeningCustomers() {
  return useQuery({
    queryKey: ["opening-customer-options"],
    queryFn: getCustomerOptions,
  });
}

export function useOpeningSuppliers() {
  return useQuery({
    queryKey: ["opening-supplier-options"],
    queryFn: getSupplierOptions,
  });
}

// saldo awal ikut muncul di piutang/hutang, daftar penjualan & PO
function useOpeningMutation<T>(fn: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      for (const key of [
        "opening-balances",
        "receivables",
        "payables",
        "sales-invoices",
        "purchase-orders",
        "reports",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}

export function useCreateOpeningReceivable() {
  return useOpeningMutation(createOpeningReceivable);
}

export function useCreateOpeningPayable() {
  return useOpeningMutation(createOpeningPayable);
}
