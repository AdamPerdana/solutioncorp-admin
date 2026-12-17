import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addToCart,
  getCart,
  getProductOptions,
  getSupplierOptions,
  removeCartLine,
  settleCart,
  updateCartLine,
} from "./api";
import type { MarketplaceCart } from "./types";

const CART_KEY = ["marketplace-cart"];

export function useCart() {
  return useQuery({ queryKey: CART_KEY, queryFn: getCart });
}

export function useMarketplaceProducts() {
  return useQuery({
    queryKey: ["marketplace-product-options"],
    queryFn: getProductOptions,
  });
}

export function useMarketplaceSuppliers() {
  return useQuery({
    queryKey: ["marketplace-supplier-options"],
    queryFn: getSupplierOptions,
  });
}

// balasan server sudah isi keranjang terbaru, langsung dipasang
function useCartMutation<T>(fn: (input: T) => Promise<MarketplaceCart>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: fn,
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  });
}

export function useAddToCart() {
  return useCartMutation(addToCart);
}

export function useUpdateCartLine() {
  return useCartMutation(
    ({ id, ...input }: { id: number; qty?: number; price?: number }) =>
      updateCartLine(id, input),
  );
}

export function useRemoveCartLine() {
  return useCartMutation(removeCartLine);
}

export function useSettleCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settleCart,
    onSuccess: () => {
      queryClient.setQueryData(CART_KEY, { lines: [], totalQty: 0, total: 0 });
      for (const key of [
        "sales-invoices",
        "products",
        "stock-card",
        "marketplace-product-options",
        "sales-product-options",
        "proforma-product-options",
        "payables",
        "purchase-orders",
      ]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}
