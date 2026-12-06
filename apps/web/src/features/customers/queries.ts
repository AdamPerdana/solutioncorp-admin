import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getCustomers, updateCustomer } from "./api";
import type { Customer, CustomerQuery } from "./types";

export function useCustomers(query: CustomerQuery) {
  return useQuery({
    queryKey: ["customers", query],
    queryFn: () => getCustomers(query),
    placeholderData: keepPreviousData,
  });
}

export function useToggleCustomerActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (customer: Customer) =>
      updateCustomer(customer.id, { isActive: !customer.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}
