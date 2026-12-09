import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createPurchaseOrder,
  getProductOptions,
  getPurchaseOrder,
  getPurchaseOrders,
  getSupplierOptions,
  voidPurchaseOrder,
} from "./api";
import type { CreatePurchaseOrderInput, PurchaseOrderQuery } from "./types";

export function usePurchaseOrders(query: PurchaseOrderQuery) {
  return useQuery({
    queryKey: ["purchase-orders", query],
    queryFn: () => getPurchaseOrders(query),
    placeholderData: keepPreviousData,
  });
}

export function usePurchaseOrder(id: number) {
  return useQuery({
    queryKey: ["purchase-orders", id],
    queryFn: () => getPurchaseOrder(id),
  });
}

export function useSupplierOptions() {
  return useQuery({
    queryKey: ["supplier-options"],
    queryFn: getSupplierOptions,
  });
}

export function useProductOptions() {
  return useQuery({
    queryKey: ["product-options"],
    queryFn: getProductOptions,
  });
}

// stok berubah → daftar produk ikut di refresh
export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePurchaseOrderInput) => createPurchaseOrder(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

// mutationFn cuma terima 1 argumen, jadi id & reason dibungkus objek
export function useVoidPurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      voidPurchaseOrder(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
