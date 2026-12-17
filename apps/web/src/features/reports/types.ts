import type { Period } from "../../lib/periods";

export type { Period };

export type ChannelAmount = { pos: number; marketplace: number; total: number };

export type ProfitLoss = Period & {
  revenue: ChannelAmount;
  cogs: ChannelAmount;
  grossProfit: number;
  expenses: { byCategory: { name: string; total: number }[]; total: number };
  netProfit: number;
};

export type SalesGroup = "product" | "customer" | "channel";

export type SalesRow = {
  key: string;
  name: string;
  detail: string | null;
  qty: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
};

export type SalesReport = Period & {
  groupBy: SalesGroup;
  rows: SalesRow[];
  total: Omit<SalesRow, "key" | "name" | "detail">;
};

export type AgingTable = {
  labels: string[];
  rows: { name: string; buckets: number[]; total: number }[];
  totals: number[];
  total: number;
};

export type AgingReport = {
  asOf: string;
  receivables: AgingTable;
  payables: AgingTable;
};

export type InventoryValue = {
  asOf: string;
  rows: {
    sku: string;
    name: string;
    stock: number;
    costPrice: number;
    value: number;
    isActive: boolean;
  }[];
  totalStock: number;
  totalValue: number;
};
