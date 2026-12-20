import { useState } from "react";
import {
  AppBar,
  Box,
  Chip,
  Drawer,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import { Outlet } from "react-router";
import { useCompanyName } from "../lib/companyProfile";
import { useDemoInfo } from "../lib/demo";
import Sidebar from "./Sidebar";

const SIDEBAR_WIDTH = 260;

const sidebarPaperSx = {
  width: SIDEBAR_WIDTH,
  boxSizing: "border-box",
  bgcolor: "background.paper",
  backgroundImage: "none",
  borderRight: 1,
  borderColor: "divider",
} as const;

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const companyName = useCompanyName();
  const { data: demo } = useDemoInfo();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Bar atas: hanya di HP */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { xs: "flex", md: "none" },
          bgcolor: "background.paper",
          backgroundImage: "none",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Buka menu"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 1 }}
          >
            <MenuOutlined />
          </IconButton>
          <Typography variant="h6" sx={{ fontSize: 16, flex: 1 }} noWrap>
            {companyName}
          </Typography>
          {demo?.demo && (
            <Chip
              label="Mode Demo"
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="aside"
        sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}
      >
        {/* HP: muncul saat tombol ☰ diklik */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: "block", md: "none" } }}
          slotProps={{ paper: { sx: sidebarPaperSx } }}
        >
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </Drawer>

        {/* Desktop: selalu tampil */}
        <Drawer
          variant="permanent"
          open
          sx={{ display: { xs: "none", md: "block" } }}
          slotProps={{ paper: { sx: sidebarPaperSx } }}
        >
          <Sidebar />
        </Drawer>
      </Box>

      {/* Isi halaman */}
      <Box
        component="main"
        sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}
      >
        <Toolbar sx={{ display: { xs: "block", md: "none" } }} />
        <Outlet />
      </Box>
    </Box>
  );
}
