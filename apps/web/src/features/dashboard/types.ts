import type { Period } from "../../lib/periods";

export type Summary = {
  revenue: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
};

export type ChannelStat = {
  channel: "POS" | "MARKETPLACE";
  count: number;
  qty: number;
  revenue: number;
  grossProfit: number;
};

export type TopRow = {
  name: string;
  detail: string | null;
  qty: number;
  revenue: number;
  grossProfit: number;
};

export type Dashboard = Period & {
  summary: Summary;
  previous: Summary & Period;
  channels: ChannelStat[];
  series: {
    unit: "day" | "month";
    points: { key: string; pos: number; marketplace: number }[];
  };
  topProducts: TopRow[];
  topCustomers: TopRow[];
};

export type DashboardTasks = {
  lateDeliveries: number;
  todayDeliveries: number;
  dueReceivables: { count: number; total: number };
  lowStock: {
    id: number;
    sku: string;
    name: string;
    stock: number;
    minStock: number;
  }[];
  marketplaceCartQty: number;
};
