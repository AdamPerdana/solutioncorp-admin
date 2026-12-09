import type { ProductOption } from "./types";

export type ItemRow = {
  key: string;
  product: ProductOption | null;
  qty: string;
  price: string;
};

export function emptyRow(): ItemRow {
  return { key: crypto.randomUUID(), product: null, qty: "1", price: "" };
}

export function isRowValid(row: ItemRow) {
  const qty = Number(row.qty);
  const price = Number(row.price);
  return (
    row.product !== null &&
    row.qty !== "" &&
    Number.isInteger(qty) &&
    qty >= 1 &&
    row.price !== "" &&
    Number.isInteger(price) &&
    price >= 0
  );
}
