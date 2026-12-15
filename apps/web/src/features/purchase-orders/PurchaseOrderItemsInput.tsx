import AddOutlined from "@mui/icons-material/AddOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import {
  Autocomplete,
  Box,
  Button,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { formatRupiah } from "../../lib/format";
import { emptyRow, isRowValid, type ItemRow } from "./itemRow";
import type { ProductOption } from "./types";

// HP: kartu per produk (label + hapus, produk, qty + harga, subtotal)
// laptop: sebaris
const ROW_GRID = {
  display: "grid",
  columnGap: 1.5,
  rowGap: 1,
  alignItems: "center",
  gridTemplateColumns: {
    xs: "1fr 1.6fr",
    md: "minmax(0, 1fr) 100px 150px 140px 40px",
  },
  gridTemplateAreas: {
    xs: `"label remove" "product product" "qty price" "subtotal subtotal"`,
    md: `"product qty price subtotal remove"`,
  },
};

type Props = {
  rows: ItemRow[];
  products: ProductOption[];
  onChange: (rows: ItemRow[]) => void;
};

export default function PurchaseOrderItemsInput({
  rows,
  products,
  onChange,
}: Props) {
  const usedIds = rows.map((row) => row.product?.id);

  function updateRow(key: string, changes: Partial<ItemRow>) {
    onChange(
      rows.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function removeRow(key: string) {
    onChange(rows.filter((row) => row.key !== key));
  }

  function addRow() {
    onChange([...rows, emptyRow()]);
  }

  return (
    <>
      {rows.map((row, index) => (
        <Box
          key={row.key}
          sx={{
            ...ROW_GRID,
            py: 1.5,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {/* judul kartu, cuma di HP */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ gridArea: "label", display: { md: "none" } }}
          >
            Produk {index + 1}
          </Typography>

          <Autocomplete
            sx={{ gridArea: "product" }}
            options={products}
            value={row.product}
            getOptionLabel={(product) => `${product.sku} · ${product.name}`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            getOptionDisabled={(product) =>
              usedIds.includes(product.id) && product.id !== row.product?.id
            }
            onChange={(_, product) =>
              updateRow(row.key, {
                product,
                price: product ? String(product.costPrice) : "",
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Produk"
                placeholder="Pilih produk"
              />
            )}
          />

          <TextField
            sx={{ gridArea: "qty" }}
            label="Qty"
            type="number"
            value={row.qty}
            onChange={(e) => updateRow(row.key, { qty: e.target.value })}
          />
          <TextField
            sx={{ gridArea: "price" }}
            label="Harga beli"
            type="number"
            value={row.price}
            onChange={(e) => updateRow(row.key, { price: e.target.value })}
          />

          <Typography sx={{ gridArea: "subtotal", textAlign: "right" }}>
            {isRowValid(row)
              ? formatRupiah(Number(row.qty) * Number(row.price))
              : "-"}
          </Typography>

          <IconButton
            sx={{ gridArea: "remove", justifySelf: "end" }}
            size="small"
            onClick={() => removeRow(row.key)}
            disabled={rows.length === 1}
            aria-label="Hapus baris"
          >
            <DeleteOutlined fontSize="small" />
          </IconButton>
        </Box>
      ))}

      <Button startIcon={<AddOutlined />} onClick={addRow} sx={{ mt: 1 }}>
        Tambah produk
      </Button>
    </>
  );
}
