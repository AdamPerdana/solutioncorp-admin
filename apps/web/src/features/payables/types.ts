export type PayableOrder = {
  id: number;
  number: string;
  date: string;
  total: number;
  // hari ini - tanggal PO
  ageDays: number;
  isDropship: boolean;
  dropshipCustomerName: string | null;
  // isi = sudah masuk daftar transfer (Diproses)
  paymentQueuedAt: string | null;
};

export type PayableSupplier = {
  supplierId: number;
  supplierName: string;
  bankAccount: string;
  total: number;
  oldestAgeDays: number;
  orders: PayableOrder[];
};

export type PayablesSummary = {
  total: number;
  supplierCount: number;
  orderCount: number;
  queuedTotal: number;
  queuedCount: number;
  oldTotal: number;
  oldCount: number;
};

export type PayablesResponse = {
  summary: PayablesSummary;
  suppliers: PayableSupplier[];
};
