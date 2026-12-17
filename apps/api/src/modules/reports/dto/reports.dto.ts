import { IsDateString, IsIn, IsOptional } from "class-validator";

export class PeriodQueryDto {
  // kosong = awal bulan ini
  @IsOptional()
  @IsDateString()
  from?: string;

  // kosong = hari ini
  @IsOptional()
  @IsDateString()
  to?: string;
}

export class SalesReportQueryDto extends PeriodQueryDto {
  @IsOptional()
  @IsIn(["product", "customer", "channel"])
  groupBy: "product" | "customer" | "channel" = "product";
}

export class ChannelAmountDto {
  pos: number;
  marketplace: number;
  total: number;
}

export class CategoryTotalDto {
  name: string;
  total: number;
}

export class ProfitLossDto {
  from: string;
  to: string;
  revenue: ChannelAmountDto;
  cogs: ChannelAmountDto;
  grossProfit: number;
  expenses: { byCategory: CategoryTotalDto[]; total: number };
  netProfit: number;
}

export class SalesRowDto {
  key: string;
  name: string;
  detail: string | null;
  qty: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
}

export class SalesReportDto {
  from: string;
  to: string;
  groupBy: string;
  rows: SalesRowDto[];
  total: Omit<SalesRowDto, "key" | "name" | "detail">;
}

export class AgingRowDto {
  name: string;
  buckets: number[];
  total: number;
}

export class AgingTableDto {
  labels: string[];
  rows: AgingRowDto[];
  totals: number[];
  total: number;
}

export class AgingReportDto {
  asOf: string;
  receivables: AgingTableDto;
  payables: AgingTableDto;
}

export class InventoryRowDto {
  sku: string;
  name: string;
  stock: number;
  costPrice: number;
  value: number;
  isActive: boolean;
}

export class InventoryValueDto {
  asOf: string;
  rows: InventoryRowDto[];
  totalStock: number;
  totalValue: number;
}
