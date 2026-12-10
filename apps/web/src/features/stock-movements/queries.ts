import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createStockAdjustment,
  getOpnameProducts,
  getProductOptions,
  getStockCard,
} from "./api";
import type { CreateStockAdjustmentInput, StockCardQuery } from "./types";

// diam dulu sampai produk dipilih
export function useStockCard(productId: number | null, query: StockCardQuery) {
  return useQuery({
    queryKey: ["stock-card", productId, query],
    queryFn: () => getStockCard(productId!, query),
    enabled: productId !== null,
    placeholderData: keepPreviousData,
  });
}

// semua produk termasuk nonaktif, karena riwayatnya tetap ada
export function useProductOptions() {
  return useQuery({
    queryKey: ["product-options", "all"],
    queryFn: getProductOptions,
  });
}

export function useOpnameProducts() {
  return useQuery({
    queryKey: ["opname-products"],
    queryFn: getOpnameProducts,
  });
}

// stok berubah → semua yang nampilin stok ikut disegarkan
export function useCreateStockAdjustment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateStockAdjustmentInput) =>
      createStockAdjustment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opname-products"] });
      queryClient.invalidateQueries({ queryKey: ["stock-card"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
