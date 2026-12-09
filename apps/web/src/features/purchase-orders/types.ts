export type PaymentMethod = "TUNAI" | "TEMPO";

export type PurchaseOrderStatus = "all" | "paid" | "unpaid" | "void";

export type PurchaseOrder = {
  id: number;
  number: string;
  supplierId: number;
  supplierName: string;
  date: string;
  paymentMethod: PaymentMethod;
  paidAt: string | null;
  total: number;
  voidedAt: string | null;
  voidReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseOrderItem = {
  id: number;
  productId: number;
  productName: string;
  qty: number;
  price: number;
  subtotal: number;
};

export type PurchaseOrderDetail = PurchaseOrder & {
  items: PurchaseOrderItem[];
  createdBy: { id: number; name: string };
};

export type PurchaseOrderQuery = {
  status: PurchaseOrderStatus;
  search?: string;
  page: number;
  limit: number;
};

export type PurchaseOrderListResponse = {
  data: PurchaseOrder[];
  total: number;
  page: number;
  limit: number;
};

export type CreatePurchaseOrderItemInput = {
  productId: number;
  qty: number;
  price: number;
};

export type CreatePurchaseOrderInput = {
  supplierId: number;
  date: string;
  paymentMethod: PaymentMethod;
  items: CreatePurchaseOrderItemInput[];
};

export type SupplierOption = {
  id: number;
  name: string;
};

export type ProductOption = {
  id: number;
  sku: string;
  name: string;
  costPrice: number;
};
