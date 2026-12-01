import { Route, Routes } from "react-router";
import ComingSoon from "./components/ComingSoon";
import { ROUTES } from "./config/routes";
import DashboardPage from "./features/dashboard/DashboardPage";
import ProductsPage from "./features/products/ProductsPage";
import DashboardLayout from "./layout/DashboardLayout";

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        {/* DASHBOARD */}
        <Route path={ROUTES.dashboard} element={<DashboardPage />} />

        {/* PERSEDIAAN */}
        <Route path={ROUTES.products} element={<ProductsPage />} />

        {/* Halaman yang belum dibuat */}
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  );
}
