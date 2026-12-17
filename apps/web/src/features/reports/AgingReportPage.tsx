import { Box, Paper, Typography } from "@mui/material";
import { formatDate, formatRupiah } from "../../lib/format";
import { useAging } from "./queries";
import type { AgingTable } from "./types";

function AgingSection({
  title,
  nameLabel,
  table,
}: {
  title: string;
  nameLabel: string;
  table: AgingTable;
}) {
  const columns = `minmax(140px, 1fr) repeat(${table.labels.length + 1}, 120px)`;
  // piutang: kolom 1 sudah telat; hutang: lewat 30 hari mulai kuning
  const lateFrom = 1;

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {table.rows.length === 0 ? (
        <Typography color="text.secondary">Tidak ada.</Typography>
      ) : (
        <Paper sx={{ overflowX: "auto" }}>
          <Box sx={{ minWidth: 140 + (table.labels.length + 1) * 128 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: columns,
                gap: 1,
                px: 2,
                py: 1.5,
                color: "text.secondary",
                typography: "body2",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <span>{nameLabel}</span>
              {table.labels.map((label) => (
                <Box key={label} sx={{ textAlign: "right" }}>
                  {label}
                </Box>
              ))}
              <Box sx={{ textAlign: "right" }}>Total</Box>
            </Box>

            {[
              ...table.rows,
              { name: "Total", buckets: table.totals, total: table.total },
            ].map((row, index, list) => {
              const isTotal = index === list.length - 1;
              return (
                <Box
                  key={row.name + index}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: columns,
                    gap: 1,
                    px: 2,
                    py: 1.25,
                    borderBottom: isTotal ? 0 : 1,
                    borderColor: "divider",
                    fontWeight: isTotal ? 600 : 400,
                    bgcolor: isTotal ? "action.hover" : undefined,
                  }}
                >
                  <Typography sx={{ fontWeight: "inherit" }} noWrap>
                    {row.name}
                  </Typography>
                  {row.buckets.map((value, bucket) => (
                    <Typography
                      key={bucket}
                      sx={{
                        textAlign: "right",
                        fontWeight: "inherit",
                        color:
                          value === 0
                            ? "text.disabled"
                            : bucket >= lateFrom + 1
                              ? "error.main"
                              : bucket >= lateFrom
                                ? "warning.main"
                                : undefined,
                      }}
                    >
                      {value === 0 ? "–" : formatRupiah(value)}
                    </Typography>
                  ))}
                  <Typography sx={{ textAlign: "right", fontWeight: 600 }}>
                    {formatRupiah(row.total)}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Paper>
      )}
    </Box>
  );
}

export default function AgingReportPage() {
  const { data, isLoading, isError } = useAging();

  return (
    <Box sx={{ maxWidth: 1100 }}>
      <Typography variant="h4">Umur Piutang & Hutang</Typography>
      {isLoading && <Typography sx={{ mt: 2 }}>Memuat laporan...</Typography>}
      {isError && <Typography sx={{ mt: 2 }}>Gagal memuat laporan</Typography>}

      {data && (
        <>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Per {formatDate(data.asOf)}
          </Typography>
          <AgingSection
            title="Piutang (dari jatuh tempo)"
            nameLabel="Customer"
            table={data.receivables}
          />
          <AgingSection
            title="Hutang (dari tanggal PO)"
            nameLabel="Supplier"
            table={data.payables}
          />
        </>
      )}
    </Box>
  );
}
