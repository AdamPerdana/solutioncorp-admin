export type PublicInvoiceItem = {
  sku: string;
  productName: string;
  qty: number;
  price: number;
  subtotal: number;
};

export type PublicCompany = {
  name: string;
  address: string;
  phone: string;
  email: string | null;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};

export type PublicInvoice = {
  number: string;
  date: string;
  dueDate: string;
  paidAt: string | null;
  voidedAt: string | null;
  linkExpiresAt: string | null;
  paymentMethod: "TUNAI" | "TEMPO";
  customerName: string;
  customerAddress: string | null;
  items: PublicInvoiceItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  company: PublicCompany;
};

//response 410 (link sudah ditutup)
export type LinkClosedInfo = {
  message: string;
  invoiceNumber: string;
  company: { name: string; phone: string };
};
