export type CartLine = {
  id: number;
  product: { id: number; sku: string; name: string; stock: number };
  supplier: { id: number; name: string } | null;
  qty: number;
  price: number;
  adds: string;
  subtotal: number;
};

export type MarketplaceCart = {
  lines: CartLine[];
  totalQty: number;
  total: number;
};

export type SettledInvoice = {
  id: number;
  number: string;
  total: number;
  supplierName: string | null;
};

export type MarketplaceProduct = {
  id: number;
  sku: string;
  name: string;
  stock: number;
};

export type MarketplaceSupplier = { id: number; name: string };
