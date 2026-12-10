export class StockAdjustmentItemResultDto {
  productId: number;
  sku: string;
  name: string;
  stockBefore: number;
  stockAfter: number;
  diff: number;
}

export class StockAdjustmentResultDto {
  adjustedCount: number;
  items: StockAdjustmentItemResultDto[];
}
