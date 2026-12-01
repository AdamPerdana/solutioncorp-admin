export class ProductResponseDto {
  id: number;
  sku: string;
  name: string;
  defaultPrice: number;
  costPrice: number;
  stock: number;
  minStock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
