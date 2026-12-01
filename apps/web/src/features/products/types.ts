export type Product = {
  id: number;
  sku: string;
  name: string;
  defaultPrice: number;
  costPrice: number;
  stock: number;
  minStock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProductStatus = "active" | "inactive" | "all";

export type ProductQuery = {
  search?: string;
  status?: ProductStatus;
};

export type CreateProductInput = {
  sku: string;
  name: string;
  defaultPrice: number;
  minStock?: number;
  costPrice: number;
};

export type UpdateProductInput = Partial<CreateProductInput> & {
  isActive?: boolean;
};
