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
import { createSupplier, updateSupplier } from "./api";
import type { CreateSupplierInput, Supplier } from "./types";

type Props = {
  open: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onSaved: (supplier: Supplier) => void;
};

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  bankAccount: "",
};

function toForm(supplier: Supplier | null) {
  if (!supplier) return emptyForm;

  return {
    name: supplier.name,
    phone: supplier.phone,
    address: supplier.address,
    bankAccount: supplier.bankAccount,
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan supplier, coba lagi.";
}

export default function SupplierFormDialog({
  open,
  supplier,
  onClose,
  onSaved,
}: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(supplier));
  const isEdit = supplier !== null;

  const mutation = useMutation({
    mutationFn: (input: CreateSupplierInput) =>
      supplier ? updateSupplier(supplier.id, input) : createSupplier(input),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      resetForm();
      onSaved(saved);
    },
  });

  const isValid =
    form.name.trim() !== "" &&
    form.phone.trim() !== "" &&
    form.address.trim() !== "" &&
    form.bankAccount.trim() !== "";

  function resetForm() {
    setForm(toForm(supplier));
    mutation.reset();
  }

  function handleSubmit() {
    mutation.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      bankAccount: form.bankAccount.trim(),
    });
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Supplier" : "Tambah Supplier"}</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {mutation.isError && (
            <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>
          )}

          <TextField
            label="Nama"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            label="Telepon"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <TextField
            label="Alamat"
            required
            helperText="Cukup isi kota"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <TextField
            label="Rekening"
            required
            helperText="0 = tunai, maksimal 30 hari"
            value={form.bankAccount}
            onChange={(e) =>
              setForm({ ...form, bankAccount: e.target.value })
            }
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
