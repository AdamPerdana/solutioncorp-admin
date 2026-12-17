import { Box, Paper, Typography } from "@mui/material";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { formatRupiah } from "../../lib/format";
import { percent } from "./format";
import FilterSelect from "../../components/FilterSelect";
import PeriodFilter from "../../components/PeriodFilter";
import { periodFromParams } from "../../lib/periods";
import { useSalesReport } from "./queries";
import type { SalesGroup } from "./types";

const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "minmax(0, 1fr) 80px 140px 140px 140px 80px",
  },
  gridTemplateAreas: {
    xs: `"name revenue" "qty profit"`,
    md: `"name qty revenue cogs profit margin"`,
  },
};

const ONLY_LAPTOP = { display: { xs: "none", md: "block" } };

const GROUP_LABEL: Record<SalesGroup, string> = {
  product: "Produk",
  customer: "Customer",
  channel: "Channel",
};

export default function SalesReportPage() {
  // dari Dashboard "Lihat semua" bawa ?groupBy=&from=&to=
  const [params] = useSearchParams();
  const [initial] = useState(() => periodFromParams(params, "month"));
  const [period, setPeriod] = useState(initial.period);
  const [groupBy, setGroupBy] = useState<SalesGroup>(
    params.get("groupBy") === "customer" ? "customer" : "product",
  );
  const { data, isLoading, isError } = useSalesReport(period, groupBy);

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <Typography variant="h4">Laporan Penjualan</Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, my: 2 }}>
        <FilterSelect
          value={groupBy}
          options={(Object.keys(GROUP_LABEL) as SalesGroup[]).map((key) => ({
            value: key,
            label: `Per ${GROUP_LABEL[key].toLowerCase()}`,
          }))}
          onChange={setGroupBy}
        />
        <PeriodFilter
          value={period}
          onChange={setPeriod}
          initialPreset={initial.preset}
        />
      </Box>

      {isLoading && <Typography>Memuat laporan...</Typography>}
      {isError && <Typography>Gagal memuat laporan</Typography>}

      {data && (
        <Paper>
          <Box
            sx={{
              ...ROW_GRID,
              display: { xs: "none", md: "grid" },
              px: 2,
              py: 1.5,
              color: "text.secondary",
              typography: "body2",
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <span>{GROUP_LABEL[groupBy]}</span>
            <Box sx={{ textAlign: "right" }}>Qty</Box>
            <Box sx={{ textAlign: "right" }}>Pendapatan</Box>
            <Box sx={{ textAlign: "right" }}>HPP</Box>
            <Box sx={{ textAlign: "right" }}>Laba kotor</Box>
            <Box sx={{ textAlign: "right" }}>Margin</Box>
          </Box>

          {data.rows.length === 0 && (
            <Typography color="text.secondary" sx={{ p: 2 }}>
              Belum ada penjualan di periode ini.
            </Typography>
          )}

          {[
            ...data.rows,
            { ...data.total, key: "total", name: "Total", detail: null },
          ].map((row) => {
            const isTotal = row.key === "total";
            return (
              <Box
                key={row.key}
                sx={{
                  ...ROW_GRID,
                  px: 2,
                  py: 1.25,
                  borderBottom: isTotal ? 0 : 1,
                  borderColor: "divider",
                  fontWeight: isTotal ? 600 : 400,
                  bgcolor: isTotal ? "action.hover" : undefined,
                }}
              >
                <Box sx={{ gridArea: "name", minWidth: 0 }}>
                  <Typography sx={{ fontWeight: "inherit" }} noWrap>
                    {row.name}
                  </Typography>
                  {row.detail && (
                    <Typography variant="body2" color="text.secondary">
                      {row.detail}
                    </Typography>
                  )}
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    gridArea: "qty",
                    textAlign: { md: "right" },
                    fontWeight: "inherit",
                  }}
                >
                  {row.qty} pcs
                </Typography>
                <Typography
                  sx={{
                    gridArea: "revenue",
                    textAlign: "right",
                    fontWeight: "inherit",
                  }}
                >
                  {formatRupiah(row.revenue)}
                </Typography>
                <Typography
                  sx={{ ...ONLY_LAPTOP, gridArea: "cogs", textAlign: "right" }}
                >
                  {formatRupiah(row.cogs)}
                </Typography>
                <Typography
                  sx={{
                    gridArea: "profit",
                    color: { xs: "text.secondary", md: "text.primary" },
                    fontSize: { xs: 14, md: "inherit" },
                    textAlign: "right",
                    fontWeight: "inherit",
                  }}
                >
                  <Box component="span" sx={{ display: { md: "none" } }}>
                    Laba{" "}
                  </Box>
                  {formatRupiah(row.grossProfit)}
                </Typography>
                <Typography
                  sx={{
                    ...ONLY_LAPTOP,
                    gridArea: "margin",
                    textAlign: "right",
                  }}
                >
                  {percent(row.grossProfit, row.revenue)}
                </Typography>
              </Box>
            );
          })}
        </Paper>
      )}
    </Box>
  );
}
