import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { formatRupiah } from "../../lib/format";
import { getProducts } from "./api";

export default function ProductsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts({}),
  });

  if (isLoading) {
    return <Typography>Memuat produk...</Typography>;
  }

  if (isError) {
    return <Typography>Gagal memuat produk</Typography>;
  }

  if (!data || data.length === 0) {
    return <Typography>Belum ada produk</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4">Produk</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Kelola daftar produk, harga, dan status.
      </Typography>

      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Nama</TableCell>
              <TableCell align="right">Harga</TableCell>
              <TableCell align="right">Stok</TableCell>
              <TableCell align="right">Min. Stok</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {data.map((product) => (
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}