import ChecklistOutlined from "@mui/icons-material/ChecklistOutlined";
import { Box, Paper, Typography, type Theme } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { ROUTES } from "../../config/routes";
import { shortRupiah } from "./format";
import type { DashboardTasks } from "./types";

type Tone = "error" | "warning" | "info";

type Task = {
  show: boolean;
  value: string;
  label: string;
  to: string;
  tone: Tone;
};

const toneSx = (tone: Tone) => ({
  bgcolor: (theme: Theme) => `${theme.palette[tone].main}1A`,
  "& .value": { color: `${tone}.main` },
});

export default function TasksCard({ tasks }: { tasks: DashboardTasks }) {
  const list: Task[] = [
    {
      show: tasks.lateDeliveries > 0,
      value: String(tasks.lateDeliveries),
      label: "Pengiriman telat",
      to: ROUTES.deliveries,
      tone: "error",
    },
    {
      show: tasks.todayDeliveries > 0,
      value: String(tasks.todayDeliveries),
      label: "Kirim hari ini",
      to: ROUTES.deliveries,
      tone: "info",
    },
    {
      show: tasks.dueReceivables.count > 0,
      value: `${tasks.dueReceivables.count} · ${shortRupiah(tasks.dueReceivables.total)}`,
      label: "Piutang jatuh tempo",
      to: ROUTES.receivables,
      tone: "warning",
    },
    {
      show: tasks.lowStock.length > 0,
      value: String(tasks.lowStock.length),
      label: "Stok menipis",
      to: ROUTES.products,
      tone: "warning",
    },
    {
      show: tasks.marketplaceCartQty > 0,
      value: `${tasks.marketplaceCartQty} pcs`,
      label: "Marketplace belum direkap",
      to: ROUTES.marketplace,
      tone: "info",
    },
  ];
  const shown = list.filter((task) => task.show);

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        <ChecklistOutlined fontSize="small" />
        <Typography sx={{ fontWeight: 600 }}>
          Perlu dikerjakan hari ini
        </Typography>
      </Box>

      {shown.length === 0 ? (
        <Typography color="text.secondary">Semua beres 👍</Typography>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr 1fr",
              md: `repeat(${shown.length}, minmax(0, 1fr))`,
            },
            gap: 1,
          }}
        >
          {shown.map((task) => (
            <Box
              key={task.label}
              component={RouterLink}
              to={task.to}
              sx={{
                ...toneSx(task.tone),
                display: "block",
                p: 1.25,
                borderRadius: 2,
                color: "text.primary",
                textDecoration: "none",
                transition: "transform 120ms",
                "&:hover": { transform: "translateY(-2px)" },
              }}
            >
              <Typography
                className="value"
                sx={{ fontSize: 18, fontWeight: 700 }}
              >
                {task.value}
              </Typography>
              <Typography variant="body2">{task.label}</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  );
}
