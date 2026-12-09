export class StockCardProductDto {
  id: number;
  sku: string;
  name: string;
  stock: number;
}

export class StockMovementPurchaseOrderDto {
  id: number;
  number: string;
}

export class StockMovementCreatorDto {
  id: number;
  name: string;
}

export class StockMovementResponseDto {
  id: number;
  type: "PURCHASE" | "SALE" | "ADJUSTMENT" | "VOID";
  qty: number;
  stockAfter: number;
  note: string | null;
  purchaseOrder: StockMovementPurchaseOrderDto | null;
  createdBy: StockMovementCreatorDto;
  createdAt: Date;
}

export class StockCardResponseDto {
  product: StockCardProductDto;
  data: StockMovementResponseDto[];
  total: number;
  page: number;
  limit: number;
}
