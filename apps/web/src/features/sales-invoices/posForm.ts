import type {
  CreateSalesInvoiceInput,
  CustomerOption,
  CustomerPrice,
  Fulfillment,
  PaymentOption,
  ProductOption,
} from "./types";

export type PriceSource = "last" | "default";

// qty & harga string
export type CartRow = {
  product: ProductOption;
  qty: string;
  price: string;
  priceSource: PriceSource;
};

export type PosFormState = {
  customer: CustomerOption | null;
  date: string;
  fulfillment: Fulfillment;
  supplierId: number | null;
  paymentOption: PaymentOption;
  termDays: string;
  shippingAddress: string;
  shippingCost: string;
  rows: CartRow[];
};

export function todayInJakarta() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

// "2026-12-14" + 14 → "2026-12-28"
export function addDays(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

// harga terakhir ke customer ini, kalau belum pernah → harga default produk
export function pickPrice(product: ProductOption, prices: CustomerPrice[]) {
  const last = prices.find((p) => p.productId === product.id);
  if (last) return { price: last.lastPrice, source: "last" as const };
  return { price: product.defaultPrice, source: "default" as const };
}

export function newCartRow(
  product: ProductOption,
  prices: CustomerPrice[],
): CartRow {
  const { price, source } = pickPrice(product, prices);
  return { product, qty: "1", price: String(price), priceSource: source };
}

// tempo customer 0 → lunas, selain itu tempo N hari
export function defaultPayment(customer: CustomerOption) {
  if (customer.defaultTermDays > 0) {
    return {
      paymentOption: "TERM" as const,
      termDays: String(customer.defaultTermDays),
    };
  }
  return { paymentOption: "PAID" as const, termDays: "" };
}

export function rowSubtotal(row: CartRow) {
  return (Number(row.qty) || 0) * (Number(row.price) || 0);
}

export function isRowValid(row: CartRow) {
  const qty = Number(row.qty);
  const price = Number(row.price);
  return (
    row.qty !== "" &&
    Number.isInteger(qty) &&
    qty >= 1 &&
    row.price !== "" &&
    Number.isInteger(price) &&
    price >= 0
  );
}

// isi form → body POST /sales-invoices
export function buildInput(form: PosFormState): CreateSalesInvoiceInput {
  return {
    customerId: form.customer!.id,
    date: form.date,
    fulfillment: form.fulfillment,
    supplierId: form.fulfillment === "DROPSHIP" ? form.supplierId! : undefined,
    paymentOption: form.paymentOption,
    termDays: form.paymentOption === "TERM" ? Number(form.termDays) : undefined,
    shippingAddress: form.shippingAddress.trim() || undefined,
    shippingCost: Number(form.shippingCost) || 0,
    items: form.rows.map((row) => ({
      productId: row.product.id,
      qty: Number(row.qty),
      price: Number(row.price),
    })),
  };
}
