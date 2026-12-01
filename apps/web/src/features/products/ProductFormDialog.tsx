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
import { createProduct, updateProduct } from "./api";
import type { CreateProductInput, Product } from "./types";

type Props = {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onSaved: (product: Product) => void;
};

const emptyForm = {
  sku: "",
  name: "",
  defaultPrice: "",
  minStock: "",
  costPrice: "",
};

function toForm(product: Product | null) {
  if (!product) return emptyForm;

  return {
    sku: product.sku,
    name: product.name,
    defaultPrice: String(product.defaultPrice),
    minStock: String(product.minStock),
    costPrice: String(product.costPrice),
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan produk, coba lagi.";
}

export default function ProductFormDialog({
  open,
  product,
  onClose,
  onSaved,
}: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(product));
  const isEdit = product !== null;

  const mutation = useMutation({
    mutationFn: (input: CreateProductInput) =>
      product ? updateProduct(product.id, input) : createProduct(input),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      resetForm();
      onSaved(saved);
    },
  });

  const isSkuConflict =
    isAxiosError(mutation.error) && mutation.error.response?.status === 409;

  const isValid =
    form.sku.trim() !== "" &&
    form.name.trim() !== "" &&
    form.defaultPrice !== "" &&
    form.costPrice !== "";

  function resetForm() {
    setForm(toForm(product));
    mutation.reset();
  }

  function handleSubmit() {
    mutation.mutate({
      sku: form.sku.trim(),
      name: form.name.trim(),
      defaultPrice: Number(form.defaultPrice),
      minStock: form.minStock === "" ? undefined : Number(form.minStock),
      costPrice: Number(form.costPrice),
    });
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Produk" : "Tambah Produk"}</DialogTitle>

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
            label="Harga Jual"
            type="number"
            required
            value={form.defaultPrice}
            onChange={(e) => setForm({ ...form, defaultPrice: e.target.value })}
          />
          <TextField
            label="Harga Modal"
            type="number"
            required
            value={form.costPrice}
            onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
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
          disabled={!isValid || mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
