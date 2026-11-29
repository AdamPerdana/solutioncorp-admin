import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

// semua field opsional: kirim yang mau diubah aja
// stock & avgCost sengaja ga ada -> kalau dikirim ditolak 400 (forbidNonWhitelisted)
export class UpdateProductDto {
  // kalau dikirim, aturannya sama kayak waktu create
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  sku?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  defaultPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minStock?: number;

  // buat nonaktifkan / aktifkan lagi
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}