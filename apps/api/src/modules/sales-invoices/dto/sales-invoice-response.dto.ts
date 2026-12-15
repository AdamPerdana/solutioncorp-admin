export class SalesInvoiceItemResponseDto {
  id: number;
  productId: number;
  sku: string;
  productName: string;
  qty: number;
  price: number;
  costPrice: number | null;
  subtotal: number;
}

export class SalesInvoiceCreatorDto {
  id: number;
  name: string;
}

export class SalesInvoiceDropshipOrderDto {
  id: number;
  number: string;
  supplierName: string;
}

// telepon customer SAAT INI (bukan salinan di nota), buat tombol WA
export class SalesInvoiceCustomerDto {
  phone: string;
}

export class SalesInvoiceResponseDto {
  id: number;
  number: string | null;
  publicToken: string;
  channel: "POS" | "MARKETPLACE";
  status: "SCHEDULED" | "FINAL";
  isDropship: boolean;
  customerId: number | null;
  customerName: string;
  customerPhone: string | null;
  customer: SalesInvoiceCustomerDto | null;
  shippingAddress: string | null;
  date: Date;
  deliveredAt: Date | null;
  paymentMethod: "TUNAI" | "TEMPO";
  termDays: number;
  dueDate: Date;
  paidAt: Date | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  voidedAt: Date | null;
  voidReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class SalesInvoiceDetailResponseDto extends SalesInvoiceResponseDto {
  items: SalesInvoiceItemResponseDto[];
  createdBy: SalesInvoiceCreatorDto;
  dropshipOrder: SalesInvoiceDropshipOrderDto | null;
}
