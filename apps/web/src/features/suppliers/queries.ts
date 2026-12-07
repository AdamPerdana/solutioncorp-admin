import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getSuppliers, updateSupplier } from "./api";
import type { Supplier, SupplierQuery } from "./types";

export function useSuppliers(query: SupplierQuery) {
  return useQuery({
    queryKey: ["suppliers", query],
    queryFn: () => getSuppliers(query),
    placeholderData: keepPreviousData,
  });
}

export function useToggleSupplierActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (supplier: Supplier) =>
      updateSupplier(supplier.id, { isActive: !supplier.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}
