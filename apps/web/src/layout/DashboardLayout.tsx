import { Box } from "@mui/material";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";

const SIDEBAR_WIDTH = 260;

export default function DashboardLayout() {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        component="aside"
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          bgcolor: "background.paper",
          borderRight: 1,
          borderColor: "divider",
        }}
      >
        <Sidebar />
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: 4 }}>
        <Outlet />
      </Box>
    </Box>
  );
}