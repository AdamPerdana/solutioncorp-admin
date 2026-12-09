export type StockType = "PURCHASE" | "SALE" | "ADJUSTMENT" | "VOID";

export type StockMovement = {
  id: number;
  type: StockType;
  qty: number;
  stockAfter: number;
  note: string | null;
  createdAt: string;
  purchaseOrder: { id: number; number: string } | null;
  createdBy: { id: number; name: string };
};

export type StockCard = {
  product: { id: number; sku: string; name: string; stock: number };
  data: StockMovement[];
  total: number;
  page: number;
  limit: number;
};

export type StockCardQuery = {
  page: number;
  limit: number;
};

export type ProductOption = {
  id: number;
  sku: string;
  name: string;
};
