import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  sku: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsInt()
  @Min(0)
  defaultPrice: number;

  @IsInt()
  @Min(0)
  costPrice: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minStock?: number;
}
