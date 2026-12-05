import { CustomerResponseDto } from "./customer-response.dto.js";

export class CustomerListResponseDto {
  data: CustomerResponseDto[];
  total: number;
  page: number;
  limit: number;
}
