import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional } from "class-validator";

export class PaySalesInvoiceDto {
  // kosong = hari ini
  @ApiPropertyOptional({ example: "2026-12-16" })
  @IsOptional()
  @IsDateString()
  date?: string;
}
