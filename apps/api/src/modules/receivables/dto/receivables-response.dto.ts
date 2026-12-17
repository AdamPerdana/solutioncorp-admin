export class ReceivableInvoiceDto {
  id: number;
  number: string;
  publicToken: string;
  date: Date;
  dueDate: Date;
  paymentMethod: "TUNAI" | "TEMPO";
  termDays: number;
  total: number;
  // sudah jatuh tempo (hari ini atau lewat) → boleh ditagih
  isDue: boolean;
  // 0 kalau belum lewat jatuh tempo
  daysOverdue: number;
}

export class ReceivableCustomerDto {
  customerId: number | null;
  customerName: string;
  // telepon customer saat ini, kalau ga ada pakai salinan di nota
  phone: string | null;
  total: number;
  overdueTotal: number;
  invoices: ReceivableInvoiceDto[];
}

export class ReceivablesSummaryDto {
  total: number;
  overdueTotal: number;
  customerCount: number;
  invoiceCount: number;
  overdueCount: number;
}

export class ReceivablesResponseDto {
  // ringkasan selalu dari SEMUA piutang (ga ikut filter)
  summary: ReceivablesSummaryDto;
  customers: ReceivableCustomerDto[];
}
