import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Typography,
} from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import AssessmentOutlined from "@mui/icons-material/AssessmentOutlined";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";
import BusinessOutlined from "@mui/icons-material/BusinessOutlined";
import CategoryOutlined from "@mui/icons-material/CategoryOutlined";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import ListAltOutlined from "@mui/icons-material/ListAltOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import ManageAccountsOutlined from "@mui/icons-material/ManageAccountsOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";
import PointOfSaleOutlined from "@mui/icons-material/PointOfSaleOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import ReceiptOutlined from "@mui/icons-material/ReceiptOutlined";
import RequestQuoteOutlined from "@mui/icons-material/RequestQuoteOutlined";
import ScheduleOutlined from "@mui/icons-material/ScheduleOutlined";
import ShoppingCartOutlined from "@mui/icons-material/ShoppingCartOutlined";
import StorefrontOutlined from "@mui/icons-material/StorefrontOutlined";
import TrendingUpOutlined from "@mui/icons-material/TrendingUpOutlined";
import TuneOutlined from "@mui/icons-material/TuneOutlined";
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
import { NavLink, useLocation } from "react-router";

type MenuItem = {
  label: string;
  path: string;
  icon: SvgIconComponent;
};

type MenuSection = {
  title?: string;
  items: MenuItem[];
};

type SidebarProps = {
  onNavigate?: () => void;
};

const menuSections: MenuSection[] = [
  {
    items: [{ label: "Dashboard", path: "/", icon: DashboardOutlined }],
  },
  {
    title: "PENJUALAN",
    items: [
      { label: "POS", path: "/penjualan/pos", icon: PointOfSaleOutlined },
      { label: "Proforma", path: "/penjualan/proforma", icon: RequestQuoteOutlined },
      { label: "Marketplace", path: "/penjualan/marketplace", icon: StorefrontOutlined },
      { label: "Daftar Penjualan", path: "/penjualan/daftar", icon: ReceiptLongOutlined },
      { label: "Pengiriman", path: "/penjualan/pengiriman", icon: LocalShippingOutlined },
    ],
  },
  {
    title: "PERSEDIAAN",
    items: [
      { label: "Purchase Order", path: "/persediaan/purchase-order", icon: ShoppingCartOutlined },
      { label: "Produk", path: "/persediaan/produk", icon: Inventory2Outlined },
      { label: "Kartu Stok", path: "/persediaan/kartu-stok", icon: ListAltOutlined },
      { label: "Stock Opname", path: "/persediaan/stock-opname", icon: FactCheckOutlined },
    ],
  },
  {
    title: "KEUANGAN",
    items: [
      { label: "Piutang", path: "/keuangan/piutang", icon: AccountBalanceWalletOutlined },
      { label: "Hutang", path: "/keuangan/hutang", icon: PaymentsOutlined },
      { label: "Biaya", path: "/keuangan/biaya", icon: ReceiptOutlined },
    ],
  },
  {
    title: "KONTAK",
    items: [
      { label: "Customer", path: "/kontak/customer", icon: PeopleOutlined },
      { label: "Supplier", path: "/kontak/supplier", icon: WarehouseOutlined },
    ],
  },
  {
    title: "LAPORAN",
    items: [
      { label: "Laba Rugi", path: "/laporan/laba-rugi", icon: TrendingUpOutlined },
      { label: "Penjualan", path: "/laporan/penjualan", icon: BarChartOutlined },
      { label: "Umur Piutang & Hutang", path: "/laporan/umur-piutang-hutang", icon: ScheduleOutlined },
      { label: "Nilai Persediaan", path: "/laporan/nilai-persediaan", icon: AssessmentOutlined },
    ],
  },
  {
    title: "PENGATURAN",
    items: [
      { label: "Profil Perusahaan", path: "/pengaturan/profil-perusahaan", icon: BusinessOutlined },
      { label: "Akun Admin", path: "/pengaturan/akun-admin", icon: ManageAccountsOutlined },
      { label: "Kategori Biaya", path: "/pengaturan/kategori-biaya", icon: CategoryOutlined },
      { label: "Setup Awal", path: "/pengaturan/setup-awal", icon: TuneOutlined },
    ],
  },
];

function isMenuActive(pathname: string, menuPath: string) {
  if (menuPath === "/") {
    return pathname === "/";
  }
  return pathname.startsWith(menuPath);
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();

  return (
    <Box>
      {/* Logo */}
      <Box sx={{ px: 2.5, py: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontSize: 16, lineHeight: 1.2 }}>
          Solution Corp
        </Typography>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          Admin
        </Typography>
      </Box>

      {/* Menu */}
      {menuSections.map((section) => (
        <List
          key={section.title ?? "utama"}
          dense
          sx={{ px: 1.5 }}
          subheader={
            section.title ? (
              <ListSubheader
                disableSticky
                sx={{
                  bgcolor: "transparent",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "text.secondary",
                  lineHeight: "32px",
                }}
              >
                {section.title}
              </ListSubheader>
            ) : undefined
          }
        >
          {section.items.map((item) => {
            const active = isMenuActive(pathname, item.path);
            const Icon = item.icon;

            return (
              <ListItemButton
                key={item.path}
                component={NavLink}
                to={item.path}
                selected={active}
                onClick={onNavigate}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected": { bgcolor: "rgba(62,157,217,0.14)" },
                }}
              >
                <ListItemIcon
                  sx={{ minWidth: 36, color: active ? "primary.main" : "text.secondary" }}
                >
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: { sx: { fontWeight: active ? 600 : 400 } },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      ))}
    </Box>
  );
}