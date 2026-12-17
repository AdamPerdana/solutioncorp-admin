export type DeliveryGroup = "overdue" | "today" | "tomorrow" | "later";

export class DeliveryItemDto {
  sku: string;
  productName: string;
  qty: number;
}

export class DeliveryOrderDto {
  id: number;
  // rencana kirim (tanggal di pesanan)
  date: Date;
  group: DeliveryGroup;
  // 0 kalau belum lewat rencana kirim
  daysLate: number;
  customerId: number | null;
  customerName: string;
  // kosong = kirim ke alamat customer seperti biasa
  shippingAddress: string | null;
  // alamat (kota) di data customer saat ini
  customerAddress: string | null;
  paymentMethod: "TUNAI" | "TEMPO";
  termDays: number;
  isPaid: boolean;
  total: number;
  items: DeliveryItemDto[];
}

export class DeliveriesSummaryDto {
  overdue: number;
  today: number;
  tomorrow: number;
  later: number;
}

export class DeliveriesResponseDto {
  summary: DeliveriesSummaryDto;
  orders: DeliveryOrderDto[];
}

// untuk badge di sidebar
export class DeliveriesCountDto {
  overdue: number;
  today: number;
}
