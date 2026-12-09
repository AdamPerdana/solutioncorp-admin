import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getProductOptions, getStockCard } from "./api";
import type { StockCardQuery } from "./types";

export function useStockCard(productId: number | null, query: StockCardQuery) {
  return useQuery({
    queryKey: ["stock-card", productId, query],
    queryFn: () => getStockCard(productId!, query),
    enabled: productId !== null,
    placeholderData: keepPreviousData,
  });
}

// semua produk termasuk nonaktif
export function useProductOptions() {
  return useQuery({
    queryKey: ["product-options", "all"],
    queryFn: getProductOptions,
  });
}
