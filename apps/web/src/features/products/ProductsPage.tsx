import { Box, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "./api";

export default function ProductsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  if (isLoading) {
    return <Typography>Memuat produk...</Typography>;
  }

  if (isError) {
    return <Typography>Gagal memuat produk</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4">Produk</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Kelola daftar produk, harga, dan status.
      </Typography>

      <pre>{JSON.stringify(data, null, 2)}</pre>
    </Box>
  );
}