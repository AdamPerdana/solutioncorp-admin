import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Box,
  Chip,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import { formatRupiah } from "../../lib/format";
import type { Product } from "./types";

function formatMargin(price: number, cost: number) {
  if (price === 0) return "–";

  const margin = Math.round(((price - cost) / price) * 100);
  return `${margin}%`;
}

// HP: nama + status, SKU, harga, stok + aksi (bertumpuk)
// laptop: sebaris kayak tabel
const ROW_GRID = {
  display: "grid",
  columnGap: 2,
  rowGap: 0.25,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr) auto",
    md: "100px minmax(0, 1fr) 110px 110px 70px 80px 90px 72px",
  },
  gridTemplateAreas: {
    xs: `"name status" "sku sku" "summary summary" "stock actions"`,
    md: `"sku name price cost margin stock status actions"`,
  },
};

const ONLY_PHONE = { display: { xs: "block", md: "none" } };
const ONLY_LAPTOP = { display: { xs: "none", md: "block" } };

type Props = {
  products: Product[];
  onEdit: (product: Product) => void;
  onToggle: (product: Product) => void;
};

export default function ProductsList({ products, onEdit, onToggle }: Props) {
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
        <span>SKU</span>
        <span>Nama</span>
        <Box sx={{ textAlign: "right" }}>Harga Jual</Box>
        <Box sx={{ textAlign: "right" }}>Modal</Box>
        <Box sx={{ textAlign: "right" }}>Margin</Box>
        <Box sx={{ textAlign: "right" }}>Stok</Box>
        <span>Status</span>
        <span />
      </Box>

      {products.map((product) => {
        const margin = formatMargin(product.defaultPrice, product.costPrice);
        // stok di bawah minimum → merah, perlu restock
        const isLow = product.stock < product.minStock;
        const stockColor = isLow ? "error.main" : "text.primary";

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
            <Typography
              sx={{ gridArea: "sku" }}
              variant="body2"
              color="text.secondary"
              noWrap
            >
              {product.sku}
            </Typography>
            <Typography sx={{ gridArea: "name" }} noWrap>
              {product.name}
            </Typography>

            {/* HP: harga, modal, margin digabung 1 baris */}
            <Typography sx={{ gridArea: "summary", ...ONLY_PHONE }}>
              {formatRupiah(product.defaultPrice)}
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
              >
                {" "}
                · modal {formatRupiah(product.costPrice)} · {margin}
              </Typography>
            </Typography>

            <Typography
              sx={{ gridArea: "price", textAlign: "right", ...ONLY_LAPTOP }}
            >
              {formatRupiah(product.defaultPrice)}
            </Typography>
            <Typography
              sx={{ gridArea: "cost", textAlign: "right", ...ONLY_LAPTOP }}
            >
              {formatRupiah(product.costPrice)}
            </Typography>
            <Typography
              sx={{ gridArea: "margin", textAlign: "right", ...ONLY_LAPTOP }}
            >
              {margin}
            </Typography>

            <Typography
              sx={{
                gridArea: "stock",
                textAlign: { md: "right" },
                color: stockColor,
                fontWeight: isLow ? 600 : undefined,
              }}
            >
              <Box component="span" sx={ONLY_PHONE}>
                Stok {product.stock}
                {isLow && ` (min ${product.minStock})`}
              </Box>
              <Box component="span" sx={ONLY_LAPTOP}>
                {product.stock}
                {isLow && ` / ${product.minStock}`}
              </Box>
            </Typography>

            <Box
              sx={{
                gridArea: "status",
                justifySelf: { xs: "end", md: "start" },
              }}
            >
              <Chip
                label={product.isActive ? "Aktif" : "Nonaktif"}
                color={product.isActive ? "success" : "default"}
                size="small"
              />
            </Box>

            <Box
              sx={{ gridArea: "actions", display: "flex", justifySelf: "end" }}
            >
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => onEdit(product)}>
                  <EditOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={product.isActive ? "Nonaktifkan" : "Aktifkan"}>
                <IconButton size="small" onClick={() => onToggle(product)}>
                  {product.isActive ? (
                    <BlockOutlined fontSize="small" />
                  ) : (
                    <CheckCircleOutlined fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        );
      })}
    </Paper>
  );
}
