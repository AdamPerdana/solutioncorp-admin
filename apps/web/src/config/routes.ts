export const ROUTES = {
  login: "/login",
  publicInvoice: "/i/:token",
  dashboard: "/",

  // PENJUALAN
  pos: "/penjualan/pos",
  proforma: "/penjualan/proforma",
  marketplace: "/penjualan/marketplace",
  sales: "/penjualan/daftar",
  salesDetail: "/penjualan/daftar/:id",
  deliveries: "/penjualan/pengiriman",

  // PERSEDIAAN
  purchaseOrders: "/persediaan/purchase-order",
  purchaseOrderNew: "/persediaan/purchase-order/baru",
  purchaseOrderDetail: "/persediaan/purchase-order/:id",
  products: "/persediaan/produk",
  stockCard: "/persediaan/kartu-stok",
  stockOpname: "/persediaan/stock-opname",

  // KEUANGAN
  receivables: "/keuangan/piutang",
  payables: "/keuangan/hutang",
  expenses: "/keuangan/biaya",

  // KONTAK
  customers: "/kontak/customer",
  suppliers: "/kontak/supplier",

  // LAPORAN
  profitLossReport: "/laporan/laba-rugi",
  salesReport: "/laporan/penjualan",
  agingReport: "/laporan/umur-piutang-hutang",
  inventoryValueReport: "/laporan/nilai-persediaan",

  // PENGATURAN
  companyProfile: "/pengaturan/profil-perusahaan",
  adminAccounts: "/pengaturan/akun-admin",
  expenseCategories: "/pengaturan/kategori-biaya",
  initialSetup: "/pengaturan/setup-awal",
} as const;

export function purchaseOrderDetailPath(id: number) {
  return ROUTES.purchaseOrderDetail.replace(":id", String(id));
}

export function salesInvoiceDetailPath(id: number) {
  return ROUTES.salesDetail.replace(":id", String(id));
}

export type BackTo = { path: string; label: string };
