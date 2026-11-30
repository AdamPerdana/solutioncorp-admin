import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useState } from "react";
import { createProduct } from "./api";
import type { Product } from "./types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: (product: Product) => void;
};

const emptyForm = {
  sku: "",
  name: "",
  defaultPrice: "",
  minStock: "",
};

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan produk, coba lagi.";
}

export default function ProductFormDialog({ open, onClose, onSaved }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);

  const mutation = useMutation({
    mutationFn: createProduct,
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setForm(emptyForm);
      onSaved(product);
    },
  });

  const isSkuConflict =
    isAxiosError(mutation.error) && mutation.error.response?.status === 409;

  function handleSubmit() {
    mutation.mutate({
      sku: form.sku.trim(),
      name: form.name.trim(),
      defaultPrice: Number(form.defaultPrice),
      minStock: form.minStock === "" ? undefined : Number(form.minStock),
    });
  }

  function handleClose() {
    setForm(emptyForm);
    mutation.reset();
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Tambah Produk</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {mutation.isError && !isSkuConflict && (
            <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>
          )}

          <TextField
            label="SKU"
            required
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            error={isSkuConflict}
            helperText={isSkuConflict ? getErrorMessage(mutation.error) : ""}
          />
          <TextField
            label="Nama"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            label="Harga"
            type="number"
            required
            value={form.defaultPrice}
            onChange={(e) => setForm({ ...form, defaultPrice: e.target.value })}
          />
          <TextField
            label="Min. Stok"
            type="number"
            value={form.minStock}
            onChange={(e) => setForm({ ...form, minStock: e.target.value })}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isPending}>
          Batal
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}