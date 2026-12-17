import { Box, Chip, Paper, Typography } from "@mui/material";
import { formatDate, formatRupiah } from "../../lib/format";
import { useInventoryValue } from "./queries";

const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "110px minmax(0, 1fr) 90px 140px 150px",
  },
  gridTemplateAreas: {
    xs: `"name value" "detail detail"`,
    md: `"sku name stock cost value"`,
  },
};

const ONLY_LAPTOP = { display: { xs: "none", md: "block" } };
const ONLY_PHONE = { display: { xs: "block", md: "none" } };

export default function InventoryValuePage() {
  const { data, isLoading, isError } = useInventoryValue();

  return (
    <Box sx={{ maxWidth: 900 }}>
      <Typography variant="h4">Nilai Persediaan</Typography>
      {isLoading && <Typography sx={{ mt: 2 }}>Memuat laporan...</Typography>}
      {isError && <Typography sx={{ mt: 2 }}>Gagal memuat laporan</Typography>}

      {data && (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "240px 240px" },
              gap: 2,
              my: 2,
            }}
          >
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Nilai persediaan
              </Typography>
              <Typography variant="h6">
                {formatRupiah(data.totalValue)}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Total stok
              </Typography>
              <Typography variant="h6">{data.totalStock} pcs</Typography>
            </Paper>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Per {formatDate(data.asOf)}, dihitung dari stok × harga modal.
          </Typography>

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
              <span>SKU</span>
              <span>Produk</span>
              <Box sx={{ textAlign: "right" }}>Stok</Box>
              <Box sx={{ textAlign: "right" }}>Harga modal</Box>
              <Box sx={{ textAlign: "right" }}>Nilai</Box>
            </Box>

            {data.rows.map((row) => (
              <Box
                key={row.sku}
                sx={{
                  ...ROW_GRID,
                  px: 2,
                  py: 1.25,
                  borderBottom: 1,
                  borderColor: "divider",
                  "&:last-of-type": { borderBottom: 0 },
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ ...ONLY_LAPTOP, gridArea: "sku" }}
                >
                  {row.sku}
                </Typography>
                <Box
                  sx={{
                    gridArea: "name",
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                    minWidth: 0,
                  }}
                >
                  <Typography noWrap>{row.name}</Typography>
                  {!row.isActive && <Chip label="Nonaktif" size="small" />}
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ ...ONLY_PHONE, gridArea: "detail" }}
                >
                  {row.sku} · {row.stock} × {formatRupiah(row.costPrice)}
                </Typography>
                <Typography
                  sx={{ ...ONLY_LAPTOP, gridArea: "stock", textAlign: "right" }}
                >
                  {row.stock}
                </Typography>
                <Typography
                  sx={{ ...ONLY_LAPTOP, gridArea: "cost", textAlign: "right" }}
                >
                  {formatRupiah(row.costPrice)}
                </Typography>
                <Typography
                  sx={{
                    gridArea: "value",
                    textAlign: "right",
                    fontWeight: 600,
                  }}
                >
                  {formatRupiah(row.value)}
                </Typography>
              </Box>
            ))}
            {data.rows.length === 0 && (
              <Typography color="text.secondary" sx={{ p: 2 }}>
                Belum ada stok.
              </Typography>
            )}
          </Paper>
        </>
      )}
    </Box>
  );
}
