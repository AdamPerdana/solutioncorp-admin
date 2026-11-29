import { Route, Routes } from "react-router";
import ComingSoon from "./components/ComingSoon";
import DashboardPage from "./features/dashboard/DashboardPage";
import DashboardLayout from "./layout/DashboardLayout";

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        {/* DASHBOARD */}
        <Route path="/" element={<DashboardPage />} />

        {/* Halaman yang belum dibuat */}
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  );
}