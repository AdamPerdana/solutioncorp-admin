import { Box, Paper, Typography } from "@mui/material";
import { PieChart } from "@mui/x-charts/PieChart";
import { formatRupiah } from "../../lib/format";
import { shortRupiah } from "./format";
import type { ChannelStat } from "./types";

const META = {
  POS: { label: "POS", color: "#3E9DD9" },
  MARKETPLACE: { label: "Marketplace", color: "#7FD4E8" },
};

export default function ChannelCard({ channels }: { channels: ChannelStat[] }) {
  const total = channels.reduce((sum, row) => sum + row.revenue, 0);
  const count = channels.reduce((sum, row) => sum + row.count, 0);

  return (
    <Paper sx={{ p: 2, minWidth: 0 }}>
      <Typography sx={{ fontWeight: 600, mb: 1 }}>Per channel</Typography>

      <Box sx={{ position: "relative", height: 180 }}>
        <PieChart
          series={[
            {
              innerRadius: 55,
              outerRadius: 80,
              paddingAngle: total ? 2 : 0,
              cornerRadius: 4,
              // kalau kosong tampil cincin abu
              data: total
                ? channels.map((row) => ({
                    id: row.channel,
                    value: row.revenue,
                    label: META[row.channel].label,
                    color: META[row.channel].color,
                  }))
                : [{ id: "empty", value: 1, color: "#E3E8EE" }],
              valueFormatter: (item) => (total ? formatRupiah(item.value) : ""),
            },
          ]}
          hideLegend
          margin={0}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Total
          </Typography>
          <Typography sx={{ fontWeight: 700 }}>{shortRupiah(total)}</Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 2 }}>
        {channels.map((row) => (
          <Box key={row.channel} sx={{ display: "flex", gap: 1.25 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: META[row.channel].color,
                mt: 0.75,
                flexShrink: 0,
              }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Typography sx={{ fontWeight: 600 }}>
                  {META[row.channel].label}
                </Typography>
                <Typography sx={{ fontWeight: 600 }}>
                  {formatRupiah(row.revenue)}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {row.count} nota · {row.qty} pcs
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  laba {shortRupiah(row.grossProfit)}
                </Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mt: 2,
          pt: 1.5,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Rata-rata nilai nota
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {formatRupiah(count ? Math.round(total / count) : 0)}
        </Typography>
      </Box>
    </Paper>
  );
}
