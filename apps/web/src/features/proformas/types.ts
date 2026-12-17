export type ProformaType = "PROFORMA" | "INVOICE";

export type ProformaCustomerOption = {
  id: number;
  name: string;
  phone: string;
  address: string;
};

export type ProformaProductOption = {
  id: number;
  sku: string;
  name: string;
  defaultPrice: number;
};

// 1 baris barang; sku kosong = ketik bebas
export type ProformaRow = {
  key: string;
  sku: string;
  productName: string;
  qty: string;
  price: string;
};

// yang dikirim ke POST /proformas/pdf
export type ProformaInput = {
  type: ProformaType;
  number: string;
  date: string;
  customerName: string;
  address?: string;
  shippingCost: number;
  items: { sku?: string; productName: string; qty: number; price: number }[];
};
