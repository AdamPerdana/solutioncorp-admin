import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

export class QueryProductDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(["active", "inactive", "all"])
  status?: "active" | "inactive" | "all";
}
