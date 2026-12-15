import { Box, Paper, TextField, Typography } from "@mui/material";
import type { OpnameProduct } from "./types";

// HP: nama + SKU, lalu sistem · fisik · selisih sebaris
// laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.5,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "1fr 1fr 1fr",
    md: "minmax(0, 1fr) 110px 130px 90px",
  },
  gridTemplateAreas: {
    xs: `"name name name" "system physical diff"`,
    md: `"name system physical diff"`,
  },
};

function formatDiff(diff: number) {
  if (diff > 0) return `+${diff}`;
  return String(diff);
}

function diffColor(diff: number) {
  if (diff > 0) return "success.main";
  if (diff < 0) return "error.main";
  return "text.secondary";
}

type Props = {
  products: OpnameProduct[];
  values: Record<number, string>;
  onChange: (productId: number, value: string) => void;
};

export default function StockOpnameList({ products, values, onChange }: Props) {
  return (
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
        <span>Produk</span>
        <Box sx={{ textAlign: "right" }}>Stok sistem</Box>
        <Box sx={{ textAlign: "right" }}>Stok fisik</Box>
        <Box sx={{ textAlign: "right" }}>Selisih</Box>
      </Box>

      {products.map((product) => {
        const value = values[product.id] ?? "";
        const diff = value === "" ? null : Number(value) - product.stock;

        return (
          <Box
            key={product.id}
            sx={{
              ...ROW_GRID,
              px: 2,
              py: 1.5,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Box sx={{ gridArea: "name", minWidth: 0 }}>
              <Typography noWrap>{product.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {product.sku}
              </Typography>
            </Box>

            <Typography
              sx={{ gridArea: "system", textAlign: { md: "right" } }}
              variant="body2"
            >
              <Box
                component="span"
                sx={{ display: { md: "none" }, color: "text.secondary" }}
              >
                Sistem{" "}
              </Box>
              {product.stock}
            </Typography>

            <TextField
              sx={{ gridArea: "physical" }}
              placeholder="Fisik"
              type="number"
              value={value}
              onChange={(e) => onChange(product.id, e.target.value)}
              slotProps={{ htmlInput: { style: { textAlign: "right" } } }}
            />

            <Typography
              sx={{
                gridArea: "diff",
                textAlign: "right",
                fontWeight: 600,
                color: diff === null ? "text.secondary" : diffColor(diff),
              }}
            >
              {diff === null ? "-" : formatDiff(diff)}
            </Typography>
          </Box>
        );
      })}
    </Paper>
  );
}
