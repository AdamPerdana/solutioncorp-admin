import { PartialType } from "@nestjs/swagger";
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

export class CreateExpenseCategoryDto {
  @IsString()
  @IsNotEmpty({ message: "Nama kategori wajib diisi" })
  @MaxLength(50)
  name: string;
}

export class UpdateExpenseCategoryDto extends PartialType(
  CreateExpenseCategoryDto,
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class QueryExpenseCategoryDto {
  @IsOptional()
  @IsIn(["active", "all"])
  status: "active" | "all" = "all";
}

export class ExpenseCategoryResponseDto {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
