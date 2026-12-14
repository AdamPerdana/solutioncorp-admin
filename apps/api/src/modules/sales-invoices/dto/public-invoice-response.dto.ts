// data invoice untuk customer (tanpa login): sengaja tanpa HPP, admin, alasan batal
export class PublicInvoiceItemDto {
  sku: string;
  productName: string;
  qty: number;
  price: number;
  subtotal: number;
}

export class PublicCompanyDto {
  name: string;
  address: string;
  phone: string;
  email: string | null;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
}

export class PublicInvoiceResponseDto {
  number: string;
  date: Date;
  dueDate: Date;
  paidAt: Date | null;
  voidedAt: Date | null;
  linkExpiresAt: Date | null;
  paymentMethod: "TUNAI" | "TEMPO";
  customerName: string;
  customerAddress: string | null;
  items: PublicInvoiceItemDto[];
  subtotal: number;
  shippingCost: number;
  total: number;
  company: PublicCompanyDto;
}
