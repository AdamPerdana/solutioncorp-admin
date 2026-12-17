export class DashboardSummaryDto {
  revenue: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
}

export class DashboardChannelDto {
  channel: "POS" | "MARKETPLACE";
  count: number;
  qty: number;
  revenue: number;
  grossProfit: number;
}

export class DashboardPointDto {
  // "2026-12-01" (harian) atau "2026-12" (bulanan)
  key: string;
  pos: number;
  marketplace: number;
}

export class DashboardTopDto {
  name: string;
  detail: string | null;
  qty: number;
  revenue: number;
  grossProfit: number;
}

export class DashboardDto {
  from: string;
  to: string;
  summary: DashboardSummaryDto;
  previous: DashboardSummaryDto & { from: string; to: string };
  channels: DashboardChannelDto[];
  series: { unit: "day" | "month"; points: DashboardPointDto[] };
  topProducts: DashboardTopDto[];
  topCustomers: DashboardTopDto[];
}

export class LowStockDto {
  id: number;
  sku: string;
  name: string;
  stock: number;
  minStock: number;
}

export class DashboardTasksDto {
  lateDeliveries: number;
  todayDeliveries: number;
  dueReceivables: { count: number; total: number };
  lowStock: LowStockDto[];
  marketplaceCartQty: number;
}
