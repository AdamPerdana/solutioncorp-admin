import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import { formatRupiah } from "../../lib/format";
import type { Product } from "./types";

type Props = {
  products: Product[];
  onEdit: (product: Product) => void;
  onToggle: (product: Product) => void;
};

export default function ProductsTable({ products, onEdit, onToggle }: Props) {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>SKU</TableCell>
            <TableCell>Nama</TableCell>
            <TableCell align="right">Harga</TableCell>
            <TableCell align="right">Stok</TableCell>
            <TableCell align="right">Min. Stok</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Aksi</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>{product.sku}</TableCell>
              <TableCell>{product.name}</TableCell>
              <TableCell align="right">
                {formatRupiah(product.defaultPrice)}
              </TableCell>
              <TableCell align="right">{product.stock}</TableCell>
              <TableCell align="right">{product.minStock}</TableCell>
              <TableCell>
                <Chip
                  label={product.isActive ? "Aktif" : "Nonaktif"}
                  color={product.isActive ? "success" : "default"}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}