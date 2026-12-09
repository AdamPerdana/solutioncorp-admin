export class PurchaseOrderItemResponseDto {
  id: number;
  productId: number;
  productName: string;
  qty: number;
  price: number;
  subtotal: number;
}

export class PurchaseOrderCreatorDto {
  id: number;
  name: string;
}

export class PurchaseOrderResponseDto {
  id: number;
  number: string;
  supplierId: number;
  supplierName: string;
  date: Date;
  paymentMethod: "TUNAI" | "TEMPO";
  paidAt: Date | null;
  total: number;
  voidedAt: Date | null;
  voidReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class PurchaseOrderDetailResponseDto extends PurchaseOrderResponseDto {
  items: PurchaseOrderItemResponseDto[];
  createdBy: PurchaseOrderCreatorDto;
}
