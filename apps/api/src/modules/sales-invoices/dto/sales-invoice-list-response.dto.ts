import { SalesInvoiceResponseDto } from "./sales-invoice-response.dto.js";

export class SalesInvoiceListResponseDto {
  data: SalesInvoiceResponseDto[];
  total: number;
  page: number;
  limit: number;
}
