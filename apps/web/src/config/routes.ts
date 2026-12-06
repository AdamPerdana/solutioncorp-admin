export const ROUTES = {
  login: "/login",
  dashboard: "/",

  // PENJUALAN
  pos: "/penjualan/pos",
  proforma: "/penjualan/proforma",
  marketplace: "/penjualan/marketplace",
  sales: "/penjualan/daftar",
  deliveries: "/penjualan/pengiriman",

  // PERSEDIAAN
  purchaseOrders: "/persediaan/purchase-order",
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
