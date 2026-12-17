import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

export class ProformaItemDto {
  // kosong = barang ketik bebas
  @IsOptional()
  @IsString()
  @MaxLength(50)
  sku?: string;

  @IsString()
  @IsNotEmpty({ message: "Nama barang wajib diisi" })
  @MaxLength(200)
  productName: string;

  @IsInt()
  @Min(1)
  @Max(1_000_000)
  qty: number;

  @IsInt()
  @Min(0)
  price: number;
}

export class CreateProformaDto {
  @IsIn(["PROFORMA", "INVOICE"])
  type: "PROFORMA" | "INVOICE";

  @IsString()
  @IsNotEmpty({ message: "Nomor wajib diisi" })
  @MaxLength(30)
  number: string;

  @IsDateString()
  date: string;

  // proforma = berlaku sampai, invoice = jatuh tempo
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsString()
  @IsNotEmpty({ message: "Nama customer wajib diisi" })
  @MaxLength(150)
  customerName: string;

  // alamat di bawah "Tagihan Kepada"
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  shippingCost: number = 0;

  @IsArray()
  @ArrayMinSize(1, { message: "Minimal berisi 1 barang" })
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ProformaItemDto)
  items: ProformaItemDto[];
}
