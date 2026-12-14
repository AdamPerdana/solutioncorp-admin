import {
  Alert,
  Box,
  Button,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useUpdateCompanyProfile } from "./queries";
import type { CompanyProfile, CompanyProfileInput } from "./types";

type FormState = Required<CompanyProfileInput>;

type Props = {
  initial: CompanyProfile | null;
};

function toFormState(profile: CompanyProfile | null): FormState {
  return {
    name: profile?.name ?? "",
    address: profile?.address ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
    bankName: profile?.bankName ?? "",
    bankAccount: profile?.bankAccount ?? "",
    bankHolder: profile?.bankHolder ?? "",
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan profil, coba lagi.";
}

const GRID = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
  gap: 2,
};

export default function CompanyProfileForm({ initial }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [saved, setSaved] = useState(false);
  const mutation = useUpdateCompanyProfile();

  // email boleh kosong, sisanya wajib
  const { email, ...required } = form;
  const isValid = Object.values(required).every((v) => v.trim() !== "");

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit() {
    mutation.mutate(
      {
        name: form.name.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        email: email.trim() || undefined,
        bankName: form.bankName.trim(),
        bankAccount: form.bankAccount.trim(),
        bankHolder: form.bankHolder.trim(),
      },
      { onSuccess: () => setSaved(true) },
    );
  }

  return (
    <>
      {!initial && (
        <Alert severity="info" sx={{ mt: 3 }}>
          Profil belum diisi. PDF invoice dan link untuk customer butuh data
          ini.
        </Alert>
      )}

      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Perusahaan
        </Typography>
        <Box sx={GRID}>
          <TextField
            label="Nama perusahaan"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 150 } }}
            sx={{ gridColumn: { sm: "1 / -1" } }}
          />
          <TextField
            label="Alamat"
            required
            multiline
            minRows={2}
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 255 } }}
            sx={{ gridColumn: { sm: "1 / -1" } }}
          />
          <TextField
            label="Telepon / WA"
            required
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 30 } }}
          />
          <TextField
            label="Email (opsional)"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
        </Box>
      </Paper>

      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Rekening transfer
        </Typography>
        <Box sx={GRID}>
          <TextField
            label="Bank"
            required
            placeholder="BCA"
            value={form.bankName}
            onChange={(e) => update("bankName", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 50 } }}
          />
          <TextField
            label="Nomor rekening"
            required
            value={form.bankAccount}
            onChange={(e) => update("bankAccount", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 50, inputMode: "numeric" } }}
          />
          <TextField
            label="Atas nama"
            required
            value={form.bankHolder}
            onChange={(e) => update("bankHolder", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 150 } }}
            sx={{ gridColumn: { sm: "1 / -1" } }}
          />
        </Box>
      </Paper>

      {mutation.isError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getErrorMessage(mutation.error)}
        </Alert>
      )}

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
        <Button
          variant="contained"
          size="large"
          onClick={handleSubmit}
          disabled={!isValid || mutation.isPending}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </Box>

      <Snackbar
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSaved(false)}
        >
          Profil tersimpan
        </Alert>
      </Snackbar>
    </>
  );
}
