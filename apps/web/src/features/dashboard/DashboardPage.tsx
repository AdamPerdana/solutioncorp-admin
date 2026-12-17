import { Alert, Box, CircularProgress, Typography } from "@mui/material";
import { useState } from "react";
import PeriodFilter from "../../components/PeriodFilter";
import { ROUTES } from "../../config/routes";
import { formatDate } from "../../lib/format";
import { presetPeriod, type Period, type Preset } from "../../lib/periods";
import ChannelCard from "./ChannelCard";
import { percent, shortRupiah } from "./format";
import KpiCards from "./KpiCards";
import { useDashboard, useDashboardTasks } from "./queries";
import SalesChart from "./SalesChart";
import TasksCard from "./TasksCard";
import TopList, { TopRow } from "./TopList";

const PRESETS: Preset[] = [
  "today",
  "week",
  "month",
  "lastMonth",
  "year",
  "custom",
];

function salesReportLink(groupBy: "product" | "customer", period: Period) {
  const params = new URLSearchParams({ groupBy, ...period });
  return `${ROUTES.salesReport}?${params}`;
}

export default function DashboardPage() {
  const [period, setPeriod] = useState(() => presetPeriod("today"));
  const dashboard = useDashboard(period);
  const tasks = useDashboardTasks();
  const data = dashboard.data;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Dashboard
          </Typography>
          <Typography color="text.secondary">
            {period.from === period.to
              ? formatDate(period.from)
              : `${formatDate(period.from)} – ${formatDate(period.to)}`}
          </Typography>
        </Box>

        <PeriodFilter
          value={period}
          onChange={setPeriod}
          presets={PRESETS}
          initialPreset="today"
        />
      </Box>

      {tasks.data && <TasksCard tasks={tasks.data} />}

      {dashboard.isError && (
        <Alert severity="error">Gagal memuat dashboard</Alert>
      )}

      {!data ? (
        dashboard.isPending && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        )
      ) : (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            opacity: dashboard.isPlaceholderData ? 0.6 : 1,
            transition: "opacity 150ms",
          }}
        >
          <KpiCards data={data} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
              gap: 2,
            }}
          >
            <SalesChart series={data.series} />
            <ChannelCard channels={data.channels} />
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 1fr",
                lg: "repeat(3, 1fr)",
              },
              gap: 2,
            }}
          >
            <TopList
              title="Performa produk"
              linkLabel="Lihat semua"
              linkTo={salesReportLink("product", period)}
              empty="Belum ada penjualan"
            >
              {data.topProducts.map((row, index) => (
                <TopRow
                  key={row.name}
                  rank={index + 1}
                  title={row.name}
                  subtitle={`${row.qty} pcs · margin ${percent(row.grossProfit, row.revenue)}`}
                  value={shortRupiah(row.revenue)}
                  valueNote={`laba ${shortRupiah(row.grossProfit)}`}
                />
              ))}
            </TopList>

            <TopList
              title="Top pelanggan"
              linkLabel="Lihat semua"
              linkTo={salesReportLink("customer", period)}
              empty="Belum ada penjualan"
            >
              {data.topCustomers.map((row, index) => (
                <TopRow
                  key={row.name}
                  rank={index + 1}
                  title={row.name}
                  subtitle={`${row.qty} pcs`}
                  value={shortRupiah(row.revenue)}
                  valueNote={`laba ${shortRupiah(row.grossProfit)}`}
                />
              ))}
            </TopList>

            <TopList
              title="Stok menipis"
              linkLabel="Lihat produk"
              linkTo={ROUTES.products}
              empty="Stok aman semua"
            >
              {(tasks.data?.lowStock ?? []).slice(0, 5).map((row) => (
                <TopRow
                  key={row.id}
                  title={row.name}
                  subtitle={row.sku}
                  value={`${row.stock} pcs`}
                  valueNote={`min ${row.minStock}`}
                  valueColor="error.main"
                />
              ))}
            </TopList>
          </Box>
        </Box>
      )}
    </Box>
  );
}
