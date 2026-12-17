import { Route, Routes } from "react-router";
import ComingSoon from "./components/ComingSoon";
import { ROUTES } from "./config/routes";
import LoginPage from "./features/auth/LoginPage";
import RequireAuth from "./features/auth/RequireAuth";
import CustomersPage from "./features/customers/CustomersPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import ProductsPage from "./features/products/ProductsPage";
import PurchaseOrderDetailPage from "./features/purchase-orders/PurchaseOrderDetailPage";
import PurchaseOrderFormPage from "./features/purchase-orders/PurchaseOrderFormPage";
import PurchaseOrdersPage from "./features/purchase-orders/PurchaseOrdersPage";
import PosPage from "./features/sales-invoices/PosPage";
import SalesInvoiceDetailPage from "./features/sales-invoices/SalesInvoiceDetailPage";
import SalesInvoicesPage from "./features/sales-invoices/SalesInvoicesPage";
import StockCardPage from "./features/stock-movements/StockCardPage";
import StockOpnamePage from "./features/stock-movements/StockOpnamePage";
import SuppliersPage from "./features/suppliers/SuppliersPage";
import DashboardLayout from "./layout/DashboardLayout";
import CompanyProfilePage from "./features/company-profile/CompanyProfilePage";
import PublicInvoicePage from "./features/public-invoice/PublicInvoicePage";
import ReceivablesPage from "./features/receivables/ReceivablesPage";
import PayablesPage from "./features/payables/PayablesPage";
import DeliveriesPage from "./features/deliveries/DeliveriesPage";
import ProformaPage from "./features/proformas/ProformaPage";
import ExpensesPage from "./features/expenses/ExpensesPage";
import MarketplacePage from "./features/marketplace/MarketplacePage";
import ProfitLossPage from "./features/reports/ProfitLossPage";
import SalesReportPage from "./features/reports/SalesReportPage";
import AgingReportPage from "./features/reports/AgingReportPage";
import InventoryValuePage from "./features/reports/InventoryValuePage";
import AdminsPage from "./features/admins/AdminsPage";
import SetupPage from "./features/opening-balances/SetupPage";
import ExpenseCategoriesPage from "./features/expenses/ExpenseCategoriesPage";

export default function App() {
  return (
    <Routes>
      {/* tanpa sidebar, tanpa login */}
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.publicInvoice} element={<PublicInvoicePage />} />

      {/* semua halaman di bawah ini wajib login */}
      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          {/* DASHBOARD */}
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />

          {/* PENJUALAN */}
          <Route path={ROUTES.pos} element={<PosPage />} />
          <Route path={ROUTES.proforma} element={<ProformaPage />} />
          <Route path={ROUTES.marketplace} element={<MarketplacePage />} />
          <Route path={ROUTES.sales} element={<SalesInvoicesPage />} />
          <Route
            path={ROUTES.salesDetail}
            element={<SalesInvoiceDetailPage />}
          />
          <Route path={ROUTES.deliveries} element={<DeliveriesPage />} />

          {/* PERSEDIAAN */}
          <Route
            path={ROUTES.purchaseOrders}
            element={<PurchaseOrdersPage />}
          />
          <Route
            path={ROUTES.purchaseOrderNew}
            element={<PurchaseOrderFormPage />}
          />
          <Route
            path={ROUTES.purchaseOrderDetail}
            element={<PurchaseOrderDetailPage />}
          />
          <Route path={ROUTES.products} element={<ProductsPage />} />
          <Route path={ROUTES.stockCard} element={<StockCardPage />} />
          <Route path={ROUTES.stockOpname} element={<StockOpnamePage />} />

          {/* KEUANGAN */}
          <Route path={ROUTES.receivables} element={<ReceivablesPage />} />
          <Route path={ROUTES.payables} element={<PayablesPage />} />
          <Route path={ROUTES.expenses} element={<ExpensesPage />} />

          {/* KONTAK */}
          <Route path={ROUTES.customers} element={<CustomersPage />} />
          <Route path={ROUTES.suppliers} element={<SuppliersPage />} />

          {/* LAPORAN */}
          <Route path={ROUTES.profitLossReport} element={<ProfitLossPage />} />
          <Route path={ROUTES.salesReport} element={<SalesReportPage />} />
          <Route path={ROUTES.agingReport} element={<AgingReportPage />} />
          <Route
            path={ROUTES.inventoryValueReport}
            element={<InventoryValuePage />}
          />

          {/* PENGATURAN */}
          <Route
            path={ROUTES.companyProfile}
            element={<CompanyProfilePage />}
          />
          <Route
            path={ROUTES.expenseCategories}
            element={<ExpenseCategoriesPage />}
          />
          <Route path={ROUTES.adminAccounts} element={<AdminsPage />} />
          <Route path={ROUTES.initialSetup} element={<SetupPage />} />

          {/* Halaman yang belum dibuat */}
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Route>
    </Routes>
  );
}
