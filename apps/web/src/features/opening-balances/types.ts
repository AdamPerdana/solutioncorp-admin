export type OpeningReceivable = {
  id: number;
  number: string;
  customerName: string;
  date: string;
  dueDate: string;
  total: number;
  paidAt: string | null;
  voidedAt: string | null;
};

export type OpeningPayable = {
  id: number;
  number: string;
  supplierName: string;
  date: string;
  total: number;
  paidAt: string | null;
  voidedAt: string | null;
};

export type OpeningBalances = {
  receivables: OpeningReceivable[];
  payables: OpeningPayable[];
};

export type Option = { id: number; name: string };
