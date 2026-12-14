import { Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from "class-validator";

export class CreateSalesInvoiceItemDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsInt()
  @Min(1)
  qty: number;

  @IsInt()
  @Min(0)
  price: number;
}

export class CreateSalesInvoiceDto {
  @IsInt()
  @Min(1)
  customerId: number;

  @IsDateString()
  date: string;

  @IsIn(["WAREHOUSE", "SCHEDULED", "DROPSHIP"])
  fulfillment: "WAREHOUSE" | "SCHEDULED" | "DROPSHIP";

  @ValidateIf((dto: CreateSalesInvoiceDto) => dto.fulfillment === "DROPSHIP")
  @IsInt({ message: "Pilih supplier untuk dropship" })
  @Min(1)
  supplierId?: number;

  @IsIn(["PAID", "ON_DELIVERY", "TERM"])
  paymentOption: "PAID" | "ON_DELIVERY" | "TERM";

  @ValidateIf((dto: CreateSalesInvoiceDto) => dto.paymentOption === "TERM")
  @IsInt({ message: "Isi lama tempo (hari)" })
  @Min(1)
  @Max(30)
  termDays?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  shippingAddress?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  shippingCost: number = 0;

  @IsArray()
  @ArrayMinSize(1, { message: "Penjualan minimal berisi 1 produk" })
  @ArrayUnique((item: CreateSalesInvoiceItemDto) => item.productId, {
    message: "Produk tidak boleh dobel dalam satu nota",
  })
  @ValidateNested({ each: true })
  @Type(() => CreateSalesInvoiceItemDto)
  items: CreateSalesInvoiceItemDto[];
}
