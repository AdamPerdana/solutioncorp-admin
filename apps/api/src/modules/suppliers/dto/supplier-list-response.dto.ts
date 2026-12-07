import { SupplierResponseDto } from "./supplier-response.dto.js";

export class SupplierListResponseDto {
  data: SupplierResponseDto[];
  total: number;
  page: number;
  limit: number;
}
