import {
  Box,
  Button,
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
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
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
import { NavLink, useLocation, useNavigate } from "react-router";
import { ROUTES } from "../config/routes";
import { useLogout, useMe } from "../features/auth/queries";
import { useDeliveriesCount } from "../features/deliveries/queries";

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
    items: [
      { label: "Dashboard", path: ROUTES.dashboard, icon: DashboardOutlined },
    ],
  },
  {
    title: "PENJUALAN",
    items: [
      { label: "POS", path: ROUTES.pos, icon: PointOfSaleOutlined },
      { label: "Proforma", path: ROUTES.proforma, icon: RequestQuoteOutlined },
      {
        label: "Marketplace",
        path: ROUTES.marketplace,
        icon: StorefrontOutlined,
      },
      {
        label: "Daftar Penjualan",
        path: ROUTES.sales,
        icon: ReceiptLongOutlined,
      },
      {
        label: "Pengiriman",
        path: ROUTES.deliveries,
        icon: LocalShippingOutlined,
      },
    ],
  },
  {
    title: "PERSEDIAAN",
    items: [
      {
        label: "Purchase Order",
        path: ROUTES.purchaseOrders,
        icon: ShoppingCartOutlined,
      },
      { label: "Produk", path: ROUTES.products, icon: Inventory2Outlined },
      { label: "Kartu Stok", path: ROUTES.stockCard, icon: ListAltOutlined },
      {
        label: "Stock Opname",
        path: ROUTES.stockOpname,
        icon: FactCheckOutlined,
      },
    ],
  },
  {
    title: "KEUANGAN",
    items: [
      {
        label: "Piutang",
        path: ROUTES.receivables,
        icon: AccountBalanceWalletOutlined,
      },
      { label: "Hutang", path: ROUTES.payables, icon: PaymentsOutlined },
      { label: "Biaya", path: ROUTES.expenses, icon: ReceiptOutlined },
    ],
  },
  {
    title: "KONTAK",
    items: [
      { label: "Customer", path: ROUTES.customers, icon: PeopleOutlined },
      { label: "Supplier", path: ROUTES.suppliers, icon: WarehouseOutlined },
    ],
  },
  {
    title: "LAPORAN",
    items: [
      {
        label: "Laba Rugi",
        path: ROUTES.profitLossReport,
        icon: TrendingUpOutlined,
      },
      { label: "Penjualan", path: ROUTES.salesReport, icon: BarChartOutlined },
      {
        label: "Umur Piutang & Hutang",
        path: ROUTES.agingReport,
        icon: ScheduleOutlined,
      },
      {
        label: "Nilai Persediaan",
        path: ROUTES.inventoryValueReport,
        icon: AssessmentOutlined,
      },
    ],
  },
  {
    title: "PENGATURAN",
    items: [
      {
        label: "Profil Perusahaan",
        path: ROUTES.companyProfile,
        icon: BusinessOutlined,
      },
      {
        label: "Akun Admin",
        path: ROUTES.adminAccounts,
        icon: ManageAccountsOutlined,
      },
      {
        label: "Kategori Biaya",
        path: ROUTES.expenseCategories,
        icon: CategoryOutlined,
      },
      { label: "Setup Awal", path: ROUTES.initialSetup, icon: TuneOutlined },
    ],
  },
];

// angka di menu Pengiriman: telat + hari ini, merah kalau ada yang telat
function DeliveriesBadge() {
  const { data } = useDeliveriesCount();
  if (!data) return null;

  const count = data.overdue + data.today;
  if (count === 0) return null;

  return (
    <Box
      component="span"
      sx={{
        bgcolor: data.overdue > 0 ? "error.main" : "primary.main",
        color: "common.white",
        borderRadius: 10,
        px: 0.75,
        minWidth: 20,
        textAlign: "center",
        fontSize: 11,
        fontWeight: 600,
        lineHeight: "20px",
      }}
    >
      {count}
    </Box>
  );
}

function isMenuActive(pathname: string, menuPath: string) {
  if (menuPath === ROUTES.dashboard) {
    return pathname === ROUTES.dashboard;
  }
  return pathname.startsWith(menuPath);
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: admin } = useMe();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate(ROUTES.login, { replace: true }),
    });
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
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
      <Box sx={{ flex: 1, overflowY: "auto" }}>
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
                    sx={{
                      minWidth: 36,
                      color: active ? "primary.main" : "text.secondary",
                    }}
                  >
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: { sx: { fontWeight: active ? 600 : 400 } },
                    }}
                  />
                  {item.path === ROUTES.deliveries && <DeliveriesBadge />}
                </ListItemButton>
              );
            })}
          </List>
        ))}
      </Box>

      {/* Admin yang login + Logout */}
      <Box sx={{ px: 2.5, py: 2, borderTop: 1, borderColor: "divider" }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {admin?.name}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", display: "block", mb: 1 }}
          noWrap
        >
          @{admin?.username}
        </Typography>
        <Button
          size="small"
          color="inherit"
          startIcon={<LogoutOutlined />}
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}
