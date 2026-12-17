import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DeliverInput } from "../../components/DeliverInvoiceDialog";
import { deliverOrder, getDeliveries, getDeliveriesCount } from "./api";

export function useDeliveries() {
  return useQuery({
    queryKey: ["deliveries"],
    queryFn: getDeliveries,
  });
}

// badge sidebar, ikut segar tiap 1 menit
export function useDeliveriesCount() {
  return useQuery({
    queryKey: ["deliveries", "count"],
    queryFn: getDeliveriesCount,
    refetchInterval: 60_000,
  });
}

// terkirim → stok berkurang, jadi invoice, bisa masuk piutang
export function useDeliverOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: DeliverInput }) =>
      deliverOrder(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["sales-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["receivables"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["sales-product-options"] });
      queryClient.invalidateQueries({ queryKey: ["stock-card"] });
      queryClient.invalidateQueries({ queryKey: ["customer-prices"] });
    },
  });
}
