import { Box, Paper, Typography } from "@mui/material";
import { formatRupiah } from "../../lib/format";
import { change, percent } from "./format";
import type { Dashboard } from "./types";

type Kpi = {
  label: string;
  value: number;
  previous: number;
  note?: string;
  // pengeluaran naik itu jelek, jadi warnanya dibalik
  lowerIsBetter?: boolean;
};

function Delta({ kpi }: { kpi: Kpi }) {
  const diff = change(kpi.value, kpi.previous);
  if (diff === null) {
    return (
      <Typography variant="caption" color="text.secondary">
        belum ada pembanding
      </Typography>
    );
  }

  const up = diff >= 0;
  const good = kpi.lowerIsBetter ? !up : up;
  return (
    <Typography
      variant="caption"
      sx={{ color: good ? "success.main" : "error.main", fontWeight: 600 }}
    >
      {up ? "▲" : "▼"} {Math.abs(diff).toFixed(1).replace(".", ",")}%
      <Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}>
        {" "}
        vs periode lalu
      </Box>
    </Typography>
  );
}

export default function KpiCards({ data }: { data: Dashboard }) {
  const { summary, previous } = data;
  const kpis: Kpi[] = [
    { label: "Omzet", value: summary.revenue, previous: previous.revenue },
    {
      label: "Laba kotor",
      value: summary.grossProfit,
      previous: previous.grossProfit,
      note: `margin ${percent(summary.grossProfit, summary.revenue)}`,
    },
    {
      label: "Laba bersih",
      value: summary.netProfit,
      previous: previous.netProfit,
      note: `${percent(summary.netProfit, summary.revenue)} dari omzet`,
    },
    {
      label: "Pengeluaran",
      value: summary.expenses,
      previous: previous.expenses,
      lowerIsBetter: true,
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
        gap: { xs: 1, md: 2 },
      }}
    >
      {kpis.map((kpi) => (
        <Paper key={kpi.label} sx={{ p: { xs: 1.5, md: 2 }, minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">
            {kpi.label}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 17, md: 22 },
              fontWeight: 700,
              my: 0.5,
              color: kpi.value < 0 ? "error.main" : "text.primary",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {formatRupiah(kpi.value)}
          </Typography>
          {kpi.note && (
            <Typography
              variant="caption"
              color="text.secondary"
              component="div"
            >
              {kpi.note}
            </Typography>
          )}
          <Delta kpi={kpi} />
        </Paper>
      ))}
    </Box>
  );
}
