import { PurchaseOrderResponseDto } from "./purchase-order-response.dto.js";

export class PurchaseOrderListResponseDto {
  data: PurchaseOrderResponseDto[];
  total: number;
  page: number;
  limit: number;
}
