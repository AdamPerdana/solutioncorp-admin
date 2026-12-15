import { Autocomplete, Box, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useProductOptions, useStockCard } from "./queries";
import StockMovementsTable from "./StockMovementsList";
import type { ProductOption } from "./types";

export default function StockCardPage() {
  const [product, setProduct] = useState<ProductOption | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const products = useProductOptions();
  const { data, isLoading, isError } = useStockCard(product?.id ?? null, {
    page,
    limit,
  });

  let content;

  if (!product) {
    content = (
      <Typography color="text.secondary">
        Pilih produk untuk melihat riwayat stoknya
      </Typography>
    );
  } else if (isLoading) {
    content = <Typography>Memuat kartu stok...</Typography>;
  } else if (isError || !data) {
    content = <Typography>Gagal memuat kartu stok</Typography>;
  } else {
    content = (
      <>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Stok sekarang: {data.product.stock}
        </Typography>

        {data.data.length === 0 ? (
          <Typography>Belum ada mutasi untuk produk ini</Typography>
        ) : (
          <StockMovementsTable
            movements={data.data}
            total={data.total}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
          />
        )}
      </>
    );
  }

  return (
    <Box>
      <Typography variant="h4">Kartu Stok</Typography>

      <Autocomplete
        options={products.data ?? []}
        loading={products.isLoading}
        value={product}
        getOptionLabel={(option) => `${option.sku} · ${option.name}`}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, value) => {
          setProduct(value);
          setPage(1);
        }}
        renderInput={(params) => (
          <TextField {...params} placeholder="Pilih produk" />
        )}
        sx={{ maxWidth: { sm: 480 }, mt: 3, mb: 3 }}
      />

      {content}
    </Box>
  );
}
