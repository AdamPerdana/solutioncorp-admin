import AddOutlined from "@mui/icons-material/AddOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import {
  Autocomplete,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import { formatRupiah } from "../../lib/format";
import { emptyRow, isRowValid, type ItemRow } from "./itemRow";
import type { ProductOption } from "./types";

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
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: "45%" }}>Produk</TableCell>
            <TableCell align="right">Qty</TableCell>
            <TableCell align="right">Harga beli</TableCell>
            <TableCell align="right">Subtotal</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key}>
              <TableCell>
                <Autocomplete
                  options={products}
                  value={row.product}
                  getOptionLabel={(product) =>
                    `${product.sku} · ${product.name}`
                  }
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  getOptionDisabled={(product) =>
                    usedIds.includes(product.id) &&
                    product.id !== row.product?.id
                  }
                  onChange={(_, product) =>
                    updateRow(row.key, {
                      product,
                      price: product ? String(product.costPrice) : "",
                    })
                  }
                  renderInput={(params) => (
                    <TextField {...params} placeholder="Pilih produk" />
                  )}
                />
              </TableCell>
              <TableCell align="right">
                <TextField
                  type="number"
                  value={row.qty}
                  onChange={(e) => updateRow(row.key, { qty: e.target.value })}
                  sx={{ width: 90 }}
                />
              </TableCell>
              <TableCell align="right">
                <TextField
                  type="number"
                  value={row.price}
                  onChange={(e) =>
                    updateRow(row.key, { price: e.target.value })
                  }
                  sx={{ width: 140 }}
                />
              </TableCell>
              <TableCell align="right">
                {isRowValid(row)
                  ? formatRupiah(Number(row.qty) * Number(row.price))
                  : "-"}
              </TableCell>
              <TableCell align="right">
                <IconButton
                  size="small"
                  onClick={() => removeRow(row.key)}
                  disabled={rows.length === 1}
                  aria-label="Hapus baris"
                >
                  <DeleteOutlined fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Button startIcon={<AddOutlined />} onClick={addRow} sx={{ mt: 1 }}>
        Tambah produk
      </Button>
    </>
  );
}
