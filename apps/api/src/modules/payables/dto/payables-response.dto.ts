export class PayableOrderDto {
  id: number;
  number: string;
  date: Date;
  total: number;
  // hari ini - tanggal PO
  ageDays: number;
  isDropship: boolean;
  // PO dropship: dikirim ke customer siapa
  dropshipCustomerName: string | null;
  // isi = sudah masuk daftar transfer (Diproses)
  paymentQueuedAt: Date | null;
}

export class PayableSupplierDto {
  supplierId: number;
  supplierName: string;
  // rekening supplier saat ini
  bankAccount: string;
  total: number;
  oldestAgeDays: number;
  orders: PayableOrderDto[];
}

export class PayablesSummaryDto {
  total: number;
  supplierCount: number;
  orderCount: number;
  queuedTotal: number;
  queuedCount: number;
  // umur > 30 hari
  oldTotal: number;
  oldCount: number;
}

export class PayablesResponseDto {
  summary: PayablesSummaryDto;
  suppliers: PayableSupplierDto[];
}

export class PayablesCountDto {
  count: number;
}
