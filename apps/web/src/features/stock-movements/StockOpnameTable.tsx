import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import type { OpnameProduct } from "./types";

type Props = {
  products: OpnameProduct[];
  values: Record<number, string>;
  onChange: (productId: number, value: string) => void;
};

function formatDiff(diff: number) {
  if (diff > 0) return `+${diff}`;
  return String(diff);
}

export default function StockOpnameTable({
  products,
  values,
  onChange,
}: Props) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Produk</TableCell>
            <TableCell align="right">Stok sistem</TableCell>
            <TableCell align="right">Stok fisik</TableCell>
            <TableCell align="right">Selisih</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {products.map((product) => {
            const value = values[product.id] ?? "";
            const diff = value === "" ? null : Number(value) - product.stock;

            return (
              <TableRow key={product.id}>
                <TableCell>
                  {product.sku} · {product.name}
                </TableCell>
                <TableCell align="right">{product.stock}</TableCell>
                <TableCell align="right">
                  <TextField
                    type="number"
                    value={value}
                    onChange={(e) => onChange(product.id, e.target.value)}
                    sx={{ width: 110 }}
                  />
                </TableCell>
                <TableCell align="right">
                  {diff === null ? (
                    "-"
                  ) : (
                    <Typography
                      component="span"
                      color={
                        diff > 0
                          ? "success.main"
                          : diff < 0
                            ? "error.main"
                            : "text.secondary"
                      }
                    >
                      {formatDiff(diff)}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
