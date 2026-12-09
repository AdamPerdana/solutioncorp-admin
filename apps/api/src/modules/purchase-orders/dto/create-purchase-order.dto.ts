import { Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from "class-validator";

export class CreatePurchaseOrderItemDto {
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

export class CreatePurchaseOrderDto {
  @IsInt()
  @Min(1)
  supplierId: number;

  @IsDateString()
  date: string;

  // default hutang
  @IsOptional()
  @IsIn(["TUNAI", "TEMPO"])
  paymentMethod: "TUNAI" | "TEMPO" = "TEMPO";

  @IsArray()
  @ArrayMinSize(1, { message: "PO minimal berisi 1 produk" })
  @ArrayUnique((item: CreatePurchaseOrderItemDto) => item.productId, {
    message: "Produk tidak boleh dobel dalam satu PO",
  })
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseOrderItemDto)
  items: CreatePurchaseOrderItemDto[];
}
