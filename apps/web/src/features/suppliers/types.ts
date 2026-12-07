export type Supplier = {
  id: number;
  name: string;
  phone: string;
  address: string;
  bankAccount: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupplierStatus = "active" | "inactive" | "all";

export type SupplierQuery = {
  search?: string;
  status?: SupplierStatus;
  page: number;
  limit: number;
};

export type SupplierListResponse = {
  data: Supplier[];
  total: number;
  page: number;
  limit: number;
};

export type CreateSupplierInput = {
  name: string;
  phone: string;
  address: string;
  bankAccount: string;
};

export type UpdateSupplierInput = Partial<CreateSupplierInput> & {
  isActive?: boolean;
};
