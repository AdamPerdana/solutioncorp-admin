import { IsDateString, IsInt, IsOptional, Max, Min } from "class-validator";
import { MAX_AMOUNT } from "../../../lib/money.js";

export class AddCartLineDto {
  @IsInt()
  @Min(1)
  productId: number;

  // kosong = dari gudang
  @IsOptional()
  @IsInt()
  @Min(1)
  supplierId?: number;

  @IsInt()
  @Min(1)
  @Max(100_000)
  qty: number;
}

export class UpdateCartLineDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100_000)
  qty?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  price?: number;
}

export class SettleMarketplaceDto {
  // kosong = hari ini
  @IsOptional()
  @IsDateString()
  date?: string;
}

export class CartLineDto {
  id: number;
  product: { id: number; sku: string; name: string; stock: number };
  supplier: { id: number; name: string } | null;
  qty: number;
  price: number;
  adds: string;
  subtotal: number;
}

export class MarketplaceCartDto {
  lines: CartLineDto[];
  totalQty: number;
  total: number;
}

export class SettledInvoiceDto {
  id: number;
  number: string;
  total: number;
  supplierName: string | null;
}

export class SettleResultDto {
  invoices: SettledInvoiceDto[];
}
