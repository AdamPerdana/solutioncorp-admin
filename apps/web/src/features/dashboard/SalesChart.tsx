import { Box, Paper, Typography } from "@mui/material";
import { LineChart, lineClasses } from "@mui/x-charts/LineChart";
import { formatRupiah } from "../../lib/format";
import { pointLabel, shortRupiah } from "./format";
import type { Dashboard } from "./types";

const COLORS = { pos: "#3E9DD9", marketplace: "#7FD4E8", total: "#C9D2DB" };

export default function SalesChart({
  series,
}: {
  series: Dashboard["series"];
}) {
  const points = series.points;
  const labels = points.map((point) => pointLabel(point.key));

  return (
    <Paper sx={{ p: 2, minWidth: 0, display: "flex", flexDirection: "column" }}>
      <Typography sx={{ fontWeight: 600 }}>
        Penjualan per {series.unit === "day" ? "hari" : "bulan"}
      </Typography>

      <Box sx={{ flex: 1, minHeight: { xs: 240, md: 300 } }}>
        <LineChart
          xAxis={[{ scaleType: "point", data: labels }]}
          yAxis={[
            {
              valueFormatter: (value: number) => shortRupiah(value),
              width: 72,
            },
          ]}
          series={[
            {
              id: "pos",
              label: "POS",
              data: points.map((point) => point.pos),
              color: COLORS.pos,
              area: true,
              curve: "monotoneX",
              showMark: false,
              valueFormatter: (value) => formatRupiah(value ?? 0),
            },
            {
              id: "marketplace",
              label: "Marketplace",
              data: points.map((point) => point.marketplace),
              color: COLORS.marketplace,
              curve: "monotoneX",
              showMark: false,
              valueFormatter: (value) => formatRupiah(value ?? 0),
            },
            {
              id: "total",
              label: "Total",
              data: points.map((point) => point.pos + point.marketplace),
              color: COLORS.total,
              curve: "monotoneX",
              showMark: false,
              valueFormatter: (value) => formatRupiah(value ?? 0),
            },
          ]}
          margin={{ left: 0, right: 8 }}
          sx={{
            [`& .${lineClasses.area}`]: { fillOpacity: 0.15 },
            [`& .${lineClasses.line}[data-series="total"]`]: {
              strokeDasharray: "6 4",
            },
          }}
        />
      </Box>
    </Paper>
  );
}
