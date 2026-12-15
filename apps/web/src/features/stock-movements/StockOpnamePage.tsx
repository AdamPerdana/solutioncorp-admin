import {
  Alert,
  Box,
  Button,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useCreateStockAdjustment, useOpnameProducts } from "./queries";
import StockOpnameList from "./StockOpnameList";

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan opname, coba lagi.";
}

function isValidStock(value: string) {
  const number = Number(value);
  return value !== "" && Number.isInteger(number) && number >= 0;
}

export default function StockOpnamePage() {
  const [note, setNote] = useState("");
  const [physical, setPhysical] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const { data: products, isLoading, isError } = useOpnameProducts();
  const mutation = useCreateStockAdjustment();

  const filled = Object.entries(physical).filter(([, value]) => value !== "");
  const isValid =
    note.trim() !== "" &&
    filled.length > 0 &&
    filled.every(([, value]) => isValidStock(value));

  function handleChange(productId: number, value: string) {
    setPhysical({ ...physical, [productId]: value });
  }

  function handleSubmit() {
    mutation.mutate(
      {
        note: note.trim(),
        items: filled.map(([productId, value]) => ({
          productId: Number(productId),
          physicalStock: Number(value),
        })),
      },
      {
        onSuccess: (result) => {
          setPhysical({});
          setNote("");
          setNotice(
            result.adjustedCount === 0
              ? "Tidak ada selisih, stok sudah sesuai"
              : `${result.adjustedCount} produk disesuaikan`,
          );
        },
      },
    );
  }

  let content;

  if (isLoading) {
    content = <Typography>Memuat produk...</Typography>;
  } else if (isError || !products) {
    content = <Typography>Gagal memuat produk</Typography>;
  } else if (products.length === 0) {
    content = <Typography>Belum ada produk aktif</Typography>;
  } else {
    content = (
      <StockOpnameList
        products={products}
        values={physical}
        onChange={handleChange}
      />
    );
  }

  return (
    <Box>
      <Typography variant="h4">Stock Opname</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Isi stok fisik hasil hitung gudang. Baris yang dikosongkan tidak diubah.
      </Typography>

      <TextField
        label="Catatan"
        required
        placeholder="Opname akhir Desember"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        sx={{ mt: 3, mb: 2, maxWidth: { sm: 480 } }}
        fullWidth
      />

      {content}

      {mutation.isError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getErrorMessage(mutation.error)}
        </Alert>
      )}

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
        <Button
          variant="contained"
          size="large"
          sx={{ width: { xs: "100%", sm: "auto" } }}
          onClick={handleSubmit}
          disabled={!isValid || mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan opname"}
        </Button>
      </Box>

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  );
}
