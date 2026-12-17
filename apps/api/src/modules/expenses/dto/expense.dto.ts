import { PartialType } from "@nestjs/swagger";
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { MAX_AMOUNT } from "../../../lib/money.js";

export class CreateExpenseDto {
  @IsDateString()
  date: string;

  @IsInt()
  @Min(1)
  categoryId: number;

  @IsInt()
  @Min(1, { message: "Jumlah minimal Rp1" })
  @Max(MAX_AMOUNT)
  amount: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}

export class UpdateExpenseDto extends PartialType(CreateExpenseDto) {}

export class QueryExpenseDto {
  // contoh 2026-12, kosong = bulan ini
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: "Format bulan YYYY-MM" })
  month?: string;
}

export class ExpenseResponseDto {
  id: number;
  date: Date;
  amount: number;
  note: string | null;
  voidedAt: Date | null;
  category: { id: number; name: string };
  createdAt: Date;
}

export class ExpenseCategoryTotalDto {
  categoryId: number;
  name: string;
  total: number;
}

export class ExpensesSummaryDto {
  total: number;
  count: number;
  byCategory: ExpenseCategoryTotalDto[];
}

export class ExpensesResponseDto {
  month: string;
  summary: ExpensesSummaryDto;
  data: ExpenseResponseDto[];
}
