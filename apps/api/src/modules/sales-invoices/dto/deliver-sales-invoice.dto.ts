import { IsBoolean, IsDateString, IsOptional } from "class-validator";

export class DeliverSalesInvoiceDto {
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsBoolean()
  paid?: boolean;
}
