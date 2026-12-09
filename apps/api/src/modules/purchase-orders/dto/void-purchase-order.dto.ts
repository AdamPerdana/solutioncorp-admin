import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class VoidPurchaseOrderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  reason: string;
}
