import { Route, Routes } from "react-router";
import ComingSoon from "./components/ComingSoon";
import { ROUTES } from "./config/routes";
import LoginPage from "./features/auth/LoginPage";
import RequireAuth from "./features/auth/RequireAuth";
import DashboardPage from "./features/dashboard/DashboardPage";
import ProductsPage from "./features/products/ProductsPage";
import CustomersPage from "./features/customers/CustomersPage";
import DashboardLayout from "./layout/DashboardLayout";
import SuppliersPage from "./features/suppliers/SuppliersPage";
import PurchaseOrdersPage from "./features/purchase-orders/PurchaseOrdersPage";

export default function App() {
  return (
    <Routes>
      {/* tanpa sidebar, tanpa login */}
      <Route path={ROUTES.login} element={<LoginPage />} />

      {/* semua halaman di bawah ini wajib login */}
      <Route element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          {/* DASHBOARD */}
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />

          {/* PERSEDIAAN */}
          <Route
            path={ROUTES.purchaseOrders}
            element={<PurchaseOrdersPage />}
          />
          <Route path={ROUTES.products} element={<ProductsPage />} />

          {/* KONTAK */}
          <Route path={ROUTES.customers} element={<CustomersPage />} />
          <Route path={ROUTES.suppliers} element={<SuppliersPage />} />

          {/* Halaman yang belum dibuat */}
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Route>
    </Routes>
  );
}
