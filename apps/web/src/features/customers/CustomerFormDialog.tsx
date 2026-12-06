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
import { createCustomer, updateCustomer } from "./api";
import type { CreateCustomerInput, Customer } from "./types";

type Props = {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSaved: (customer: Customer) => void;
};

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  defaultTermDays: "0",
};

function toForm(customer: Customer | null) {
  if (!customer) return emptyForm;

  return {
    name: customer.name,
    phone: customer.phone,
    address: customer.address,
    defaultTermDays: String(customer.defaultTermDays),
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan customer, coba lagi.";
}

export default function CustomerFormDialog({
  open,
  customer,
  onClose,
  onSaved,
}: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(customer));
  const isEdit = customer !== null;

  const mutation = useMutation({
    mutationFn: (input: CreateCustomerInput) =>
      customer ? updateCustomer(customer.id, input) : createCustomer(input),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      resetForm();
      onSaved(saved);
    },
  });

  const term = Number(form.defaultTermDays);
  const isValid =
    form.name.trim() !== "" &&
    form.phone.trim() !== "" &&
    form.address.trim() !== "" &&
    form.defaultTermDays !== "" &&
    term >= 0 &&
    term <= 30;

  function resetForm() {
    setForm(toForm(customer));
    mutation.reset();
  }

  function handleSubmit() {
    mutation.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      defaultTermDays: term,
    });
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? "Edit Customer" : "Tambah Customer"}</DialogTitle>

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
            label="Tempo (hari)"
            type="number"
            required
            helperText="0 = tunai, maksimal 30 hari"
            value={form.defaultTermDays}
            onChange={(e) =>
              setForm({ ...form, defaultTermDays: e.target.value })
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
