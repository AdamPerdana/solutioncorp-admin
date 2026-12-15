export type PaymentMethod = "TUNAI" | "TEMPO";
export type InvoiceStatus = "SCHEDULED" | "FINAL";
export type Fulfillment = "WAREHOUSE" | "SCHEDULED" | "DROPSHIP";
export type PaymentOption = "PAID" | "ON_DELIVERY" | "TERM";

export type SalesInvoiceStatusFilter =
  "all" | "scheduled" | "unpaid" | "overdue" | "paid" | "void";

export type SalesInvoice = {
  id: number;
  number: string | null;
  publicToken: string;
  channel: "POS" | "MARKETPLACE";
  status: InvoiceStatus;
  isDropship: boolean;
  customerId: number | null;
  customerName: string;
  customerPhone: string | null;
  customer: { phone: string } | null;
  shippingAddress: string | null;
  date: string;
  deliveredAt: string | null;
  paymentMethod: PaymentMethod;
  termDays: number;
  dueDate: string;
  paidAt: string | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  voidedAt: string | null;
  voidReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SalesInvoiceItem = {
  id: number;
  productId: number;
  sku: string;
  productName: string;
  qty: number;
  price: number;
  costPrice: number | null;
  subtotal: number;
};

export type SalesInvoiceDetail = SalesInvoice & {
  items: SalesInvoiceItem[];
  createdBy: { id: number; name: string };
  dropshipOrder: { id: number; number: string; supplierName: string } | null;
};

export type SalesInvoiceQuery = {
  status: SalesInvoiceStatusFilter;
  search?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
};

export type SalesInvoiceListResponse = {
  data: SalesInvoice[];
  total: number;
  page: number;
  limit: number;
};

export type CreateSalesInvoiceItemInput = {
  productId: number;
  qty: number;
  price: number;
};

export type CreateSalesInvoiceInput = {
  customerId: number;
  date: string;
  fulfillment: Fulfillment;
  supplierId?: number;
  paymentOption: PaymentOption;
  termDays?: number;
  shippingAddress?: string;
  shippingCost: number;
  items: CreateSalesInvoiceItemInput[];
};

export type DeliverSalesInvoiceInput = {
  date?: string;
  paid?: boolean;
};

// pilihan di form POS
export type CustomerOption = {
  id: number;
  name: string;
  phone: string;
  address: string;
  defaultTermDays: number;
};

export type CustomerPrice = {
  productId: number;
  lastPrice: number;
  updatedAt: string;
};

export type SupplierOption = {
  id: number;
  name: string;
};

export type ProductOption = {
  id: number;
  sku: string;
  name: string;
  defaultPrice: number;
  costPrice: number;
  stock: number;
};

export type CompanyProfileSummary = {
  name: string;
  phone: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};
