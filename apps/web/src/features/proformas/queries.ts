import { useQuery } from "@tanstack/react-query";
import { getCustomerOptions, getProductOptions } from "./api";

// key sama dengan POS → customer baru dari mana pun ikut muncul
export function useCustomerOptions() {
  return useQuery({
    queryKey: ["customer-options"],
    queryFn: getCustomerOptions,
  });
}

export function useProductOptions() {
  return useQuery({
    queryKey: ["proforma-product-options"],
    queryFn: getProductOptions,
  });
}
