import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import {
  Autocomplete,
  Box,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { formatRupiah } from "../../lib/format";
import { newCartRow, rowSubtotal, type CartRow } from "./posForm";
import type { CustomerPrice, Fulfillment, ProductOption } from "./types";

type Props = {
  rows: CartRow[];
  products: ProductOption[];
  prices: CustomerPrice[];
  fulfillment: Fulfillment;
  shippingCost: number;
  ready: boolean;
  onChange: (rows: CartRow[]) => void;
};

const PRICE_LABEL = { last: "Harga terakhir", default: "Harga default" };

export default function PosCart({
  rows,
  products,
  prices,
  fulfillment,
  shippingCost,
  ready,
  onChange,
}: Props) {
  const [search, setSearch] = useState("");

  // produk yang udah di keranjang ga muncul lagi di pilihan
  const usedIds = new Set(rows.map((row) => row.product.id));
  const options = products.filter((product) => !usedIds.has(product.id));
  const checkStock = fulfillment === "WAREHOUSE";

  const subtotal = rows.reduce((sum, row) => sum + rowSubtotal(row), 0);

  function addProduct(product: ProductOption | null) {
    if (!product) return;
    onChange([...rows, newCartRow(product, prices)]);
    setSearch("");
  }

  function updateRow(productId: number, changes: Partial<CartRow>) {
    onChange(
      rows.map((row) =>
        row.product.id === productId ? { ...row, ...changes } : row,
      ),
    );
  }

  function removeRow(productId: number) {
    onChange(rows.filter((row) => row.product.id !== productId));
  }

  return (
    <Box>
      <Autocomplete
        options={options}
        value={null}
        inputValue={search}
        onInputChange={(_, text, reason) => {
          if (reason !== "reset") setSearch(text);
        }}
        disabled={!ready}
        getOptionLabel={(product) => `${product.sku} · ${product.name}`}
        onChange={(_, product) => addProduct(product)}
        renderOption={(props, product) => {
          const { key, ...rest } = props;
          const empty = checkStock && product.stock <= 0;
          return (
            <li key={key} {...rest}>
              <Box sx={{ display: "flex", width: "100%", gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography>{product.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {product.sku}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  color={empty ? "error" : "text.secondary"}
                >
                  Stok {product.stock}
                </Typography>
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Tambah produk"
            placeholder={ready ? "Ketik nama atau SKU" : "Pilih customer dulu"}
          />
        )}
      />

      <Table size="small" sx={{ mt: 2 }}>
        <TableHead>
          <TableRow>
            <TableCell>Produk</TableCell>
            <TableCell align="right" sx={{ width: 100 }}>
              Qty
            </TableCell>
            <TableCell align="right" sx={{ width: 170 }}>
              Harga
            </TableCell>
            <TableCell align="right">Subtotal</TableCell>
            <TableCell sx={{ width: 48 }} />
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                <Typography color="text.secondary">
                  Keranjang masih kosong
                </Typography>
              </TableCell>
            </TableRow>
          )}

          {rows.map((row) => {
            const qty = Number(row.qty);
            const price = Number(row.price);
            const stockShort = checkStock && qty > row.product.stock;
            const belowCost = row.price !== "" && price < row.product.costPrice;

            return (
              <TableRow key={row.product.id}>
                <TableCell>
                  <Typography>{row.product.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {row.product.sku} · stok {row.product.stock}
                  </Typography>
                  {stockShort && (
                    <Typography variant="body2" color="error">
                      Stok kurang (sisa {row.product.stock})
                    </Typography>
                  )}
                  {belowCost && (
                    <Typography variant="body2" color="warning.main">
                      Di bawah modal ({formatRupiah(row.product.costPrice)})
                    </Typography>
                  )}
                </TableCell>

                <TableCell align="right">
                  <TextField
                    type="number"
                    size="small"
                    value={row.qty}
                    error={stockShort || row.qty === "" || qty < 1}
                    onChange={(e) =>
                      updateRow(row.product.id, { qty: e.target.value })
                    }
                    slotProps={{ htmlInput: { min: 1 } }}
                  />
                </TableCell>

                <TableCell align="right">
                  <TextField
                    type="number"
                    size="small"
                    value={row.price}
                    error={row.price === ""}
                    onChange={(e) =>
                      updateRow(row.product.id, { price: e.target.value })
                    }
                    helperText={PRICE_LABEL[row.priceSource]}
                    slotProps={{
                      htmlInput: { min: 0 },
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">Rp</InputAdornment>
                        ),
                      },
                    }}
                  />
                </TableCell>

                <TableCell align="right">
                  {formatRupiah(rowSubtotal(row))}
                </TableCell>

                <TableCell>
                  <IconButton
                    aria-label="Hapus"
                    onClick={() => removeRow(row.product.id)}
                  >
                    <DeleteOutlined />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <Box sx={{ mt: 2, ml: "auto", maxWidth: 280 }}>
        <TotalLine label="Subtotal" value={subtotal} />
        <TotalLine label="Ongkir" value={shippingCost} />
        <TotalLine label="Total" value={subtotal + shippingCost} bold />
      </Box>
    </Box>
  );
}

function TotalLine({
  label,
  value,
  bold,
}: {
  label: string;
  value: number;
  bold?: boolean;
}) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
      <Typography variant={bold ? "h6" : "body1"}>{label}</Typography>
      <Typography variant={bold ? "h6" : "body1"}>
        {formatRupiah(value)}
      </Typography>
    </Box>
  );
}
