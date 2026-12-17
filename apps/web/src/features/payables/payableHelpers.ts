import type { PayableOrder, PayableSupplier } from "./types";

// umur di atas ini ditandai kuning (sama dengan backend)
export const OLD_PAYABLE_DAYS = 30;

export function sumOrders(orders: PayableOrder[]) {
  return orders.reduce((total, order) => total + order.total, 0);
}

// supplier yang punya PO sesuai filter (diproses / belum), PO lain dibuang
export function filterSuppliers(
  suppliers: PayableSupplier[],
  queued: boolean,
): PayableSupplier[] {
  return suppliers
    .map((supplier) => {
      const orders = supplier.orders.filter(
        (order) => (order.paymentQueuedAt !== null) === queued,
      );
      return { ...supplier, orders, total: sumOrders(orders) };
    })
    .filter((supplier) => supplier.orders.length > 0);
}

// "PO/20261112/090000" → "20261112-090000", digabung jadi 1 berita transfer
export function transferNote(orders: PayableOrder[]) {
  const numbers = orders.map((order) =>
    order.number.replace("PO/", "").replace("/", "-"),
  );
  return `PO ${numbers.join(", ")}`;
}
