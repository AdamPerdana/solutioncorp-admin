import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import {
  Autocomplete,
  Box,
  createFilterOptions,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { formatRupiah } from "../../lib/format";
import { newRow, rowSubtotal } from "./proformaForm";
import type { ProformaProductOption, ProformaRow } from "./types";

// pilihan di kolom cari: produk, atau "tambah sebagai barang bebas"
type Option = ProformaProductOption | { freeText: string };

const filterProducts = createFilterOptions<Option>({
  stringify: (option) =>
    "freeText" in option ? option.freeText : `${option.sku} ${option.name}`,
});

// nama barang selebar baris (barang bebas perlu ruang ketik),
// qty, harga, subtotal di baris bawahnya
const ROW_GRID = {
  display: "grid",
  gap: 1.5,
  alignItems: "start",
  gridTemplateColumns: {
    xs: "90px minmax(0, 1fr) 40px",
    md: "90px minmax(0, 1fr) 140px 40px",
  },
  gridTemplateAreas: {
    xs: `"name name remove" "qty price price" "subtotal subtotal subtotal"`,
    md: `"name name name remove" "qty price subtotal ."`,
  },
};

type Props = {
  rows: ProformaRow[];
  products: ProformaProductOption[];
  shippingCost: number;
  onChange: (rows: ProformaRow[]) => void;
};

export default function ProformaCart({
  rows,
  products,
  shippingCost,
  onChange,
}: Props) {
  const [search, setSearch] = useState("");

  // produk yang udah dipilih ga muncul lagi
  const usedSkus = new Set(rows.map((row) => row.sku).filter(Boolean));
  const options = products.filter((product) => !usedSkus.has(product.sku));
  const subtotal = rows.reduce((sum, row) => sum + rowSubtotal(row), 0);

  function addOption(option: Option | string | null) {
    if (!option) return;
    if (typeof option === "string") {
      if (option.trim()) onChange([...rows, newRow("", option.trim(), "")]);
    } else if ("freeText" in option) {
      onChange([...rows, newRow("", option.freeText, "")]);
    } else {
      onChange([
        ...rows,
        newRow(option.sku, option.name, String(option.defaultPrice)),
      ]);
    }
    setSearch("");
  }

  function updateRow(key: string, changes: Partial<ProformaRow>) {
    onChange(
      rows.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  return (
    <Box>
      <Autocomplete<Option, false, false, true>
        freeSolo
        options={options}
        value={null}
        inputValue={search}
        onInputChange={(_, value, reason) => {
          if (reason !== "reset") setSearch(value);
        }}
        filterOptions={(list, state) => {
          const found = filterProducts(list, state);
          const text = state.inputValue.trim();
          // ketikan yang belum ada di produk → bisa jadi barang bebas
          return text ? [...found, { freeText: text }] : found;
        }}
        getOptionLabel={(option) =>
          typeof option === "string"
            ? option
            : "freeText" in option
              ? option.freeText
              : `${option.sku} ${option.name}`
        }
        onChange={(_, option) => addOption(option)}
        renderOption={(props, option) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest}>
              {"freeText" in option ? (
                <Typography color="primary">
                  Tambah "{option.freeText}" sebagai barang bebas
                </Typography>
              ) : (
                <Box>
                  <Typography>{option.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {option.sku} · {formatRupiah(option.defaultPrice)}
                  </Typography>
                </Box>
              )}
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField {...params} label="Tambah produk atau ketik nama barang" />
        )}
      />

      {rows.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Belum ada barang.
        </Typography>
      ) : (
        <Box sx={{ display: "grid", gap: 2.5, mt: 2 }}>
          {rows.map((row) => (
            <Box key={row.key} sx={ROW_GRID}>
              {row.sku ? (
                <Box sx={{ gridArea: "name", minWidth: 0 }}>
                  <Typography noWrap>{row.productName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {row.sku}
                  </Typography>
                </Box>
              ) : (
                <TextField
                  label="Nama barang"
                  value={row.productName}
                  onChange={(e) =>
                    updateRow(row.key, { productName: e.target.value })
                  }
                  sx={{ gridArea: "name" }}
                  slotProps={{ htmlInput: { maxLength: 200 } }}
                />
              )}

              <TextField
                label="Qty"
                type="number"
                value={row.qty}
                onChange={(e) => updateRow(row.key, { qty: e.target.value })}
                sx={{ gridArea: "qty" }}
                slotProps={{ htmlInput: { min: 1 } }}
              />

              <TextField
                label="Harga"
                type="number"
                value={row.price}
                onChange={(e) => updateRow(row.key, { price: e.target.value })}
                sx={{ gridArea: "price" }}
                slotProps={{
                  htmlInput: { min: 0 },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">Rp</InputAdornment>
                    ),
                  },
                }}
              />

              <Typography
                sx={{
                  gridArea: "subtotal",
                  textAlign: "right",
                  pt: { md: 2 },
                }}
              >
                {formatRupiah(rowSubtotal(row))}
              </Typography>

              <IconButton
                aria-label={`Hapus ${row.productName}`}
                onClick={() =>
                  onChange(rows.filter((item) => item.key !== row.key))
                }
                sx={{ gridArea: "remove" }}
              >
                <DeleteOutlined />
              </IconButton>
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ ml: "auto", maxWidth: 320, mt: 3 }}>
        <Line label="Subtotal" value={subtotal} />
        <Line label="Ongkir" value={shippingCost} />
        <Line label="Total" value={subtotal + shippingCost} bold />
      </Box>
    </Box>
  );
}

function Line({
  label,
  value,
  bold,
}: {
  label: string;
  value: number;
  bold?: boolean;
}) {
  const variant = bold ? "h6" : "body1";
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
      <Typography variant={variant}>{label}</Typography>
      <Typography variant={variant}>{formatRupiah(value)}</Typography>
    </Box>
  );
}
