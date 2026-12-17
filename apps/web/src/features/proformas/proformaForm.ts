import { todayInJakarta } from "../../lib/dates";
import type {
  ProformaCustomerOption,
  ProformaInput,
  ProformaRow,
  ProformaType,
} from "./types";

export type ProformaFormState = {
  type: ProformaType;
  number: string;
  date: string;
  // dipilih dari daftar (null = ketik nama bebas)
  customer: ProformaCustomerOption | null;
  customerName: string;
  phone: string;
  address: string;
  shippingCost: string;
  rows: ProformaRow[];
};

export const TITLES: Record<ProformaType, string> = {
  PROFORMA: "Proforma invoice",
  INVOICE: "Invoice",
};

// "PI/20261217/201605" dari jam sekarang (WIB), kayak nomor POS
export function newProformaNumber() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value;

  return `PI/${get("year")}${get("month")}${get("day")}/${get("hour")}${get("minute")}${get("second")}`;
}

export function initialProformaForm(
  type: ProformaType = "PROFORMA",
): ProformaFormState {
  return {
    type,
    number: newProformaNumber(),
    date: todayInJakarta(),
    customer: null,
    customerName: "",
    phone: "",
    address: "",
    shippingCost: "",
    rows: [],
  };
}

export function newRow(sku: string, productName: string, price: string) {
  return { key: crypto.randomUUID(), sku, productName, qty: "1", price };
}

export function rowSubtotal(row: ProformaRow) {
  return (Number(row.qty) || 0) * (Number(row.price) || 0);
}

export function isRowValid(row: ProformaRow) {
  const qty = Number(row.qty);
  const price = Number(row.price);
  return (
    row.productName.trim() !== "" &&
    Number.isInteger(qty) &&
    qty >= 1 &&
    row.price !== "" &&
    Number.isInteger(price) &&
    price >= 0
  );
}

export function totals(form: ProformaFormState) {
  const subtotal = form.rows.reduce((sum, row) => sum + rowSubtotal(row), 0);
  const shippingCost = Number(form.shippingCost) || 0;
  return { subtotal, shippingCost, total: subtotal + shippingCost };
}

// alasan pertama kenapa PDF belum bisa dibuat, null = siap
export function getBlocker(form: ProformaFormState) {
  if (form.number.trim() === "") return "Isi nomor";
  if (!form.date) return "Isi tanggal";
  if (form.customerName.trim() === "") return "Pilih atau ketik customer";
  if (form.rows.length === 0) return "Tambah minimal 1 barang";
  if (!form.rows.every(isRowValid)) return "Cek qty & harga barang";
  return null;
}

export function buildProformaInput(form: ProformaFormState): ProformaInput {
  // alamat kirim kosong → kota customer (kalau dipilih dari daftar)
  const address = form.address.trim() || form.customer?.address || undefined;

  return {
    type: form.type,
    number: form.number.trim(),
    date: form.date,
    customerName: form.customerName.trim(),
    address,
    shippingCost: Number(form.shippingCost) || 0,
    items: form.rows.map((row) => ({
      sku: row.sku || undefined,
      productName: row.productName.trim(),
      qty: Number(row.qty),
      price: Number(row.price),
    })),
  };
}

// "PI/20261217/201605" + "Customer A" → "PI-20261217-201605 Customer A.pdf"
export function proformaFileName(form: ProformaFormState) {
  return `${form.number.trim().replaceAll("/", "-")} ${form.customerName.trim()}.pdf`;
}
