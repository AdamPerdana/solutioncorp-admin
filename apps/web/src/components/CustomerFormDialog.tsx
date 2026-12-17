import { Alert, Stack, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import FormDialog from "./FormDialog";
import { saveCustomer, type SavedCustomer } from "../lib/customers";
import { getErrorMessage } from "../lib/errors";

type Props = {
  open: boolean;
  // null = customer baru
  customer: SavedCustomer | null;
  onClose: () => void;
  onSaved: (customer: SavedCustomer) => void;
};

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  defaultTermDays: "0",
};

function toForm(customer: SavedCustomer | null) {
  if (!customer) return emptyForm;

  return {
    name: customer.name,
    phone: customer.phone,
    address: customer.address,
    defaultTermDays: String(customer.defaultTermDays),
  };
}

// dipakai menu Customer, POS, dan Proforma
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
    mutationFn: () =>
      saveCustomer(customer?.id ?? null, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        defaultTermDays: Number(form.defaultTermDays),
      }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customer-options"] });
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

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <FormDialog
      open={open}
      title={isEdit ? "Edit Customer" : "Tambah Customer"}
      canSubmit={isValid}
      saving={mutation.isPending}
      onSubmit={() => mutation.mutate()}
      onClose={handleClose}
    >
      <Stack spacing={2}>
        {mutation.isError && (
          <Alert severity="error">
            {getErrorMessage(
              mutation.error,
              "Gagal menyimpan customer, coba lagi.",
            )}
          </Alert>
        )}

        <TextField
          label="Nama"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <TextField
          label="Telepon"
          type="tel"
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
    </FormDialog>
  );
}
