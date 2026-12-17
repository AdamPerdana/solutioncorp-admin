import { IsIn, IsOptional } from "class-validator";

export const RECEIVABLE_TYPES = ["all", "overdue", "term", "cod"] as const;
export type ReceivableType = (typeof RECEIVABLE_TYPES)[number];

export class QueryReceivablesDto {
  // all = semua, overdue = telat, term = tempo, cod = bayar saat sampai
  @IsOptional()
  @IsIn(RECEIVABLE_TYPES)
  type: ReceivableType = "all";
}
