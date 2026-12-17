import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { MAX_AMOUNT } from "../../../lib/money.js";

class OpeningBase {
  // nomor nota dari sistem lama
  @IsString()
  @IsNotEmpty({ message: "Nomor nota wajib diisi" })
  @MaxLength(30)
  number: string;

  @IsDateString()
  date: string;

  @IsInt()
  @Min(1)
  @Max(MAX_AMOUNT)
  amount: number;
}

export class CreateOpeningReceivableDto extends OpeningBase {
  @IsInt()
  @Min(1)
  customerId: number;

  @IsDateString()
  dueDate: string;
}

export class CreateOpeningPayableDto extends OpeningBase {
  @IsInt()
  @Min(1)
  supplierId: number;
}

export class OpeningReceivableDto {
  id: number;
  number: string | null;
  customerName: string;
  date: Date;
  dueDate: Date;
  total: number;
  paidAt: Date | null;
  voidedAt: Date | null;
}

export class OpeningPayableDto {
  id: number;
  number: string;
  supplierName: string;
  date: Date;
  total: number;
  paidAt: Date | null;
  voidedAt: Date | null;
}

export class OpeningBalancesDto {
  receivables: OpeningReceivableDto[];
  payables: OpeningPayableDto[];
}
