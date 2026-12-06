export type Customer = {
  id: number;
  name: string;
  phone: string;
  address: string;
  defaultTermDays: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerStatus = "active" | "inactive" | "all";

export type CustomerQuery = {
  search?: string;
  status?: CustomerStatus;
  page: number;
  limit: number;
};

export type CustomerListResponse = {
  data: Customer[];
  total: number;
  page: number;
  limit: number;
};

export type CreateCustomerInput = {
  name: string;
  phone: string;
  address: string;
  defaultTermDays?: number;
};

export type UpdateCustomerInput = Partial<CreateCustomerInput> & {
  isActive?: boolean;
};
