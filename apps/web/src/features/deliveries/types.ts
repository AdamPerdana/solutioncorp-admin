export type DeliveryGroup = "overdue" | "today" | "tomorrow" | "later";

export type DeliveryItem = {
  sku: string;
  productName: string;
  qty: number;
};

export type DeliveryOrder = {
  id: number;
  // rencana kirim
  date: string;
  group: DeliveryGroup;
  daysLate: number;
  customerId: number | null;
  customerName: string;
  // kosong = kirim ke alamat customer seperti biasa
  shippingAddress: string | null;
  customerAddress: string | null;
  paymentMethod: "TUNAI" | "TEMPO";
  termDays: number;
  isPaid: boolean;
  total: number;
  items: DeliveryItem[];
};

export type DeliveriesResponse = {
  summary: Record<DeliveryGroup, number>;
  orders: DeliveryOrder[];
};

export type DeliveriesCount = {
  overdue: number;
  today: number;
};
