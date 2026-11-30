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
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { formatRupiah } from "../../lib/format";
import { getProducts } from "./api";
import type { ProductStatus } from "./types";

export default function ProductsPage() {
  const [status, setStatus] = useState<ProductStatus>("all");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { status }],
    queryFn: () => getProducts({ status }),
    placeholderData: keepPreviousData,
  });

  let content;

  if (isLoading) {
    content = <Typography>Memuat produk...</Typography>;
  } else if (isError) {
    content = <Typography>Gagal memuat produk</Typography>;
  } else if (!data || data.length === 0) {
    content = <Typography>Tidak ada produk</Typography>;
  } else {
    content = (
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
    );
  }

  return (
    <Box>
      <Typography variant="h4">Produk</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Kelola daftar produk, harga, dan status.
      </Typography>

      <Box sx={{ mt: 3, mb: 2 }}>
        <ToggleButtonGroup
          value={status}
          exclusive
          size="small"
          onChange={(_, value) => {
            if (value) setStatus(value);
          }}
        >
          <ToggleButton value="all">Semua</ToggleButton>
          <ToggleButton value="active">Aktif</ToggleButton>
          <ToggleButton value="inactive">Nonaktif</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {content}
    </Box>
  );
}