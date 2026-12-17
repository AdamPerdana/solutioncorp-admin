import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsOptional } from "class-validator";
import { PayableIdsDto } from "./payable-ids.dto.js";

export class PayPayablesDto extends PayableIdsDto {
  // kosong = hari ini
  @ApiPropertyOptional({ example: "2026-12-17" })
  @IsOptional()
  @IsDateString()
  date?: string;
}
