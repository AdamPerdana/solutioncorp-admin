import { Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

export class CreateStockAdjustmentItemDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsInt()
  @Min(0)
  physicalStock: number;
}

export class CreateStockAdjustmentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  note: string;

  @IsArray()
  @ArrayMinSize(1, { message: "Isi stok fisik minimal 1 produk" })
  @ArrayUnique((item: CreateStockAdjustmentItemDto) => item.productId, {
    message: "Produk tidak boleh dobel",
  })
  @ValidateNested({ each: true })
  @Type(() => CreateStockAdjustmentItemDto)
  items: CreateStockAdjustmentItemDto[];
}
