import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createSalesInvoice,
  deliverSalesInvoice,
  getCustomerOptions,
  getCustomerPrices,
  getProductOptions,
  getSalesInvoice,
  getSalesInvoices,
  getSupplierOptions,
  paySalesInvoice,
  regenerateSalesInvoiceLink,
  voidSalesInvoice,
} from "./api";
import type {
  CreateSalesInvoiceInput,
  DeliverSalesInvoiceInput,
  SalesInvoiceQuery,
} from "./types";

export function useSalesInvoices(query: SalesInvoiceQuery) {
  return useQuery({
    queryKey: ["sales-invoices", query],
    queryFn: () => getSalesInvoices(query),
    placeholderData: keepPreviousData,
  });
}

export function useSalesInvoice(id: number) {
  return useQuery({
    queryKey: ["sales-invoices", id],
    queryFn: () => getSalesInvoice(id),
  });
}

export function useCustomerOptions() {
  return useQuery({
    queryKey: ["customer-options"],
    queryFn: getCustomerOptions,
  });
}

// baru jalan setelah customer dipilih
export function useCustomerPrices(customerId: number | null) {
  return useQuery({
    queryKey: ["customer-prices", customerId],
    queryFn: () => getCustomerPrices(customerId!),
    enabled: customerId !== null,
  });
}

export function useSupplierOptions() {
  return useQuery({
    queryKey: ["supplier-options"],
    queryFn: getSupplierOptions,
  });
}

// key beda dari PO karena di sini butuh stok & harga jual
export function useProductOptions() {
  return useQuery({
    queryKey: ["sales-product-options"],
    queryFn: getProductOptions,
  });
}

// jual/kirim/batal bisa ubah stok, harga terakhir, PO dropship, dan pengiriman
function useInvalidateAfterSale() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["sales-invoices"] });
    queryClient.invalidateQueries({ queryKey: ["products"] });
    queryClient.invalidateQueries({ queryKey: ["sales-product-options"] });
    queryClient.invalidateQueries({ queryKey: ["stock-card"] });
    queryClient.invalidateQueries({ queryKey: ["customer-prices"] });
    queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    queryClient.invalidateQueries({ queryKey: ["receivables"] });
    queryClient.invalidateQueries({ queryKey: ["deliveries"] });
  };
}

export function useCreateSalesInvoice() {
  const invalidate = useInvalidateAfterSale();

  return useMutation({
    mutationFn: (input: CreateSalesInvoiceInput) => createSalesInvoice(input),
    onSuccess: invalidate,
  });
}

export function useDeliverSalesInvoice() {
  const invalidate = useInvalidateAfterSale();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: DeliverSalesInvoiceInput;
    }) => deliverSalesInvoice(id, input),
    onSuccess: invalidate,
  });
}

export function useVoidSalesInvoice() {
  const invalidate = useInvalidateAfterSale();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      voidSalesInvoice(id, reason),
    onSuccess: invalidate,
  });
}

export function useRegenerateLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => regenerateSalesInvoiceLink(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-invoices"] });
    },
  });
}

// lunas → daftar penjualan & piutang ikut berubah
export function usePaySalesInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, date }: { id: number; date: string }) =>
      paySalesInvoice(id, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["receivables"] });
    },
  });
}
