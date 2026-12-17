import AddOutlined from "@mui/icons-material/AddOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
import {
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import { useState } from "react";
import type { MarketplaceProduct, MarketplaceSupplier } from "./types";

export type Source = {
  dropship: boolean;
  supplier: MarketplaceSupplier | null;
};

type Props = {
  products: MarketplaceProduct[];
  suppliers: MarketplaceSupplier[];
  source: Source;
  // qty gudang yang sudah di keranjang, buat hitung sisa stok
  inCart: Map<number, number>;
  adding: boolean;
  onSourceChange: (source: Source) => void;
  onAdd: (productId: number, qty: number) => void;
};

export default function MarketplaceCatalog({
  products,
  suppliers,
  source,
  inCart,
  adding,
  onSourceChange,
  onAdd,
}: Props) {
  const [search, setSearch] = useState("");
  const [qtys, setQtys] = useState<Record<number, string>>({});

  const keyword = search.trim().toLowerCase();
  const shown = products.filter(
    (product) =>
      !keyword ||
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword),
  );
  const needSupplier = source.dropship && !source.supplier;

  function add(productId: number) {
    const qty = Number(qtys[productId]);
    if (!Number.isInteger(qty) || qty < 1 || needSupplier) return;
    onAdd(productId, qty);
    setQtys((prev) => ({ ...prev, [productId]: "" }));
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Typography variant="body2" color="text.secondary">
        Dikirim dari
      </Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        value={source.dropship ? "dropship" : "warehouse"}
        onChange={(_, value: string | null) => {
          if (value) {
            onSourceChange({ ...source, dropship: value === "dropship" });
          }
        }}
      >
        <ToggleButton value="warehouse" sx={{ gap: 1 }}>
          <WarehouseOutlined fontSize="small" /> Gudang
        </ToggleButton>
        <ToggleButton value="dropship" sx={{ gap: 1 }}>
          <LocalShippingOutlined fontSize="small" /> Supplier
        </ToggleButton>
      </ToggleButtonGroup>

      {source.dropship && (
        <Autocomplete
          options={suppliers}
          value={source.supplier}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, supplier) => onSourceChange({ ...source, supplier })}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Supplier"
              required
              error={needSupplier}
            />
          )}
        />
      )}

      <TextField
        placeholder="Cari produk / SKU"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Box sx={{ display: "grid", gap: 1 }}>
        {shown.map((product) => {
          const left = product.stock - (inCart.get(product.id) ?? 0);

          return (
            <Box
              key={product.id}
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 72px auto",
                gap: 1,
                alignItems: "center",
                p: 1,
                borderRadius: 1,
                bgcolor: "action.hover",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap>{product.name}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {product.sku}
                  {!source.dropship && (
                    <Box
                      component="span"
                      sx={{ color: left < 0 ? "error.main" : undefined }}
                    >
                      {` · sisa ${left}`}
                    </Box>
                  )}
                </Typography>
              </Box>
              <TextField
                size="small"
                type="number"
                placeholder="Qty"
                value={qtys[product.id] ?? ""}
                onChange={(e) =>
                  setQtys((prev) => ({ ...prev, [product.id]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") add(product.id);
                }}
                slotProps={{
                  htmlInput: { min: 1, "aria-label": `Qty ${product.name}` },
                }}
              />
              <Button
                variant="outlined"
                startIcon={<AddOutlined />}
                onClick={() => add(product.id)}
                disabled={adding || needSupplier || !qtys[product.id]}
              >
                Tambah
              </Button>
            </Box>
          );
        })}
        {shown.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Produk tidak ditemukan
          </Typography>
        )}
      </Box>
    </Box>
  );
}
