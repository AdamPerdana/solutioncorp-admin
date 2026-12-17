import { Box, Divider, Paper, Typography } from "@mui/material";
import { useState, type ReactNode } from "react";
import { formatDate, formatRupiah } from "../../lib/format";
import { percent } from "./format";
import PeriodFilter from "../../components/PeriodFilter";
import { presetPeriod } from "../../lib/periods";
import { useProfitLoss } from "./queries";

function Line({
  label,
  value,
  note,
  bold,
  indent,
  negative,
}: {
  label: ReactNode;
  value: number;
  note?: string;
  bold?: boolean;
  indent?: boolean;
  negative?: boolean;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        gap: 2,
        py: 0.75,
        pl: indent ? 2 : 0,
        fontWeight: bold ? 600 : 400,
      }}
    >
      <Typography sx={{ fontWeight: "inherit" }}>{label}</Typography>
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "baseline" }}>
        {note && (
          <Typography variant="body2" color="text.secondary">
            {note}
          </Typography>
        )}
        <Typography
          sx={{
            fontWeight: "inherit",
            color: value < 0 ? "error.main" : undefined,
            whiteSpace: "nowrap",
          }}
        >
          {negative && value > 0
            ? `(${formatRupiah(value)})`
            : formatRupiah(value)}
        </Typography>
      </Box>
    </Box>
  );
}

function Section({ title }: { title: string }) {
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ mt: 2, mb: 0.5, letterSpacing: "0.06em", fontWeight: 600 }}
    >
      {title}
    </Typography>
  );
}

export default function ProfitLossPage() {
  const [period, setPeriod] = useState(() => presetPeriod("month"));
  const { data, isLoading, isError } = useProfitLoss(period);

  return (
    <Box sx={{ maxWidth: 760 }}>
      <Typography variant="h4">Laba Rugi</Typography>
      <Box sx={{ my: 2 }}>
        <PeriodFilter value={period} onChange={setPeriod} />
      </Box>

      {isLoading && <Typography>Memuat laporan...</Typography>}
      {isError && <Typography>Gagal memuat laporan</Typography>}

      {data && (
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="body2" color="text.secondary">
            {formatDate(data.from)} – {formatDate(data.to)}
          </Typography>

          <Section title="PENDAPATAN" />
          <Line label="Penjualan POS" value={data.revenue.pos} indent />
          <Line
            label="Penjualan Marketplace"
            value={data.revenue.marketplace}
            indent
          />
          <Line label="Total pendapatan" value={data.revenue.total} bold />

          <Section title="HARGA POKOK PENJUALAN" />
          <Line label="HPP POS" value={data.cogs.pos} indent negative />
          <Line
            label="HPP Marketplace"
            value={data.cogs.marketplace}
            indent
            negative
          />
          <Line label="Total HPP" value={data.cogs.total} bold negative />

          <Divider sx={{ my: 1.5 }} />
          <Line
            label="LABA KOTOR"
            value={data.grossProfit}
            note={percent(data.grossProfit, data.revenue.total)}
            bold
          />

          <Section title="BEBAN OPERASIONAL" />
          {data.expenses.byCategory.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ pl: 2 }}>
              Belum ada biaya
            </Typography>
          )}
          {data.expenses.byCategory.map((row) => (
            <Line
              key={row.name}
              label={row.name}
              value={row.total}
              indent
              negative
            />
          ))}
          <Line label="Total beban" value={data.expenses.total} bold negative />

          <Divider sx={{ my: 1.5, borderBottomWidth: 2 }} />
          <Line
            label="LABA BERSIH"
            value={data.netProfit}
            note={percent(data.netProfit, data.revenue.total)}
            bold
          />

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Ongkir tidak termasuk pendapatan. Penjualan batal dan pesanan yang
            belum terkirim tidak dihitung.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
