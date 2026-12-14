import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class VoidSalesInvoiceDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  reason: string;
}
