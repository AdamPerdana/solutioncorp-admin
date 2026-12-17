export type ReceivableType = "all" | "overdue" | "term" | "cod";

export type ReceivableInvoice = {
  id: number;
  number: string;
  publicToken: string;
  date: string;
  dueDate: string;
  paymentMethod: "TUNAI" | "TEMPO";
  termDays: number;
  total: number;
  // sudah jatuh tempo (hari ini / lewat) → ikut ditagih
  isDue: boolean;
  daysOverdue: number;
};

export type ReceivableCustomer = {
  customerId: number | null;
  customerName: string;
  phone: string | null;
  total: number;
  overdueTotal: number;
  invoices: ReceivableInvoice[];
};

export type ReceivablesSummary = {
  total: number;
  overdueTotal: number;
  customerCount: number;
  invoiceCount: number;
  overdueCount: number;
};

export type ReceivablesResponse = {
  summary: ReceivablesSummary;
  customers: ReceivableCustomer[];
};
