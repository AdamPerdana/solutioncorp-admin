import { api } from "../../lib/api";
import type {
  CompanyProfileSummary,
  CreateSalesInvoiceInput,
  CustomerOption,
  CustomerPrice,
  DeliverSalesInvoiceInput,
  ProductOption,
  SalesInvoiceDetail,
  SalesInvoiceListResponse,
  SalesInvoiceQuery,
  SupplierOption,
} from "./types";

export async function getSalesInvoices(query: SalesInvoiceQuery) {
  const response = await api.get<SalesInvoiceListResponse>("/sales-invoices", {
    params: query,
  });
  return response.data;
}

export async function getSalesInvoice(id: number) {
  const response = await api.get<SalesInvoiceDetail>(`/sales-invoices/${id}`);
  return response.data;
}

export async function createSalesInvoice(input: CreateSalesInvoiceInput) {
  const response = await api.post<SalesInvoiceDetail>("/sales-invoices", input);
  return response.data;
}

export async function deliverSalesInvoice(
  id: number,
  input: DeliverSalesInvoiceInput,
) {
  const response = await api.post<SalesInvoiceDetail>(
    `/sales-invoices/${id}/deliver`,
    input,
  );
  return response.data;
}

export async function regenerateSalesInvoiceLink(id: number) {
  const response = await api.post<SalesInvoiceDetail>(
    `/sales-invoices/${id}/regenerate-link`,
  );
  return response.data;
}

export async function voidSalesInvoice(id: number, reason: string) {
  const response = await api.post<SalesInvoiceDetail>(
    `/sales-invoices/${id}/void`,
    { reason },
  );
  return response.data;
}

export async function getCustomerOptions() {
  const response = await api.get<{ data: CustomerOption[] }>("/customers", {
    params: { status: "active", limit: 100 },
  });
  return response.data.data;
}

export async function getCustomerPrices(customerId: number) {
  const response = await api.get<CustomerPrice[]>(
    `/customers/${customerId}/prices`,
  );
  return response.data;
}

export async function getSupplierOptions() {
  const response = await api.get<{ data: SupplierOption[] }>("/suppliers", {
    params: { status: "active", limit: 100 },
  });
  return response.data.data;
}

export async function getProductOptions() {
  const response = await api.get<ProductOption[]>("/products", {
    params: { status: "active" },
  });
  return response.data;
}

export function invoicePdfUrl(id: number) {
  return `${api.defaults.baseURL}/sales-invoices/${id}/pdf`;
}

export function deliveryNotePdfUrl(id: number) {
  return `${api.defaults.baseURL}/sales-invoices/${id}/delivery-note`;
}

export async function getCompanyProfile() {
  const response = await api.get<CompanyProfileSummary | "">(
    "/company-profile",
  );
  return response.data || null;
}
