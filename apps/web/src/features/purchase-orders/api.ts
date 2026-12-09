import { api } from "../../lib/api";
import type {
  CreatePurchaseOrderInput,
  ProductOption,
  PurchaseOrderDetail,
  PurchaseOrderListResponse,
  PurchaseOrderQuery,
  SupplierOption,
} from "./types";

export async function getPurchaseOrders(query: PurchaseOrderQuery) {
  const response = await api.get<PurchaseOrderListResponse>(
    "/purchase-orders",
    { params: query },
  );
  return response.data;
}

export async function getPurchaseOrder(id: number) {
  const response = await api.get<PurchaseOrderDetail>(`/purchase-orders/${id}`);
  return response.data;
}

export async function createPurchaseOrder(input: CreatePurchaseOrderInput) {
  const response = await api.post<PurchaseOrderDetail>(
    "/purchase-orders",
    input,
  );
  return response.data;
}

export async function voidPurchaseOrder(id: number, reason: string) {
  const response = await api.post<PurchaseOrderDetail>(
    `/purchase-orders/${id}/void`,
    { reason },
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
