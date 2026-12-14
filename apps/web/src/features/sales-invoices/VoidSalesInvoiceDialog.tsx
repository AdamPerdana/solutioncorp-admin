import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useVoidSalesInvoice } from "./queries";
import type { SalesInvoiceDetail } from "./types";

type Props = {
  open: boolean;
  invoice: SalesInvoiceDetail;
  onClose: () => void;
  onVoided: () => void;
};

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal membatalkan, coba lagi.";
}

// akibat batal beda-beda, kasih tau admin sebelum yakin
function getConsequence(invoice: SalesInvoiceDetail) {
  if (invoice.dropshipOrder)
    return `PO dropship ${invoice.dropshipOrder.number} ke ${invoice.dropshipOrder.supplierName} ikut dibatalkan.`;
  if (invoice.status === "SCHEDULED")
    return "Pesanan ini belum dikirim, jadi stok tidak berubah.";
  return "Stok produk di nota ini dikembalikan ke gudang.";
}

export default function VoidSalesInvoiceDialog({
  open,
  invoice,
  onClose,
  onVoided,
}: Props) {
  const [reason, setReason] = useState("");
  const mutation = useVoidSalesInvoice();

  function handleClose() {
    setReason("");
    mutation.reset();
    onClose();
  }

  function handleSubmit() {
    mutation.mutate(
      { id: invoice.id, reason: reason.trim() },
      {
        onSuccess: () => {
          setReason("");
          onVoided();
        },
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Batalkan {invoice.number ?? "pesanan"}?</DialogTitle>

      <DialogContent>
        <Stack spacing={2}>
          <DialogContentText>
            {getConsequence(invoice)} Yang sudah batal tidak bisa dikembalikan.
          </DialogContentText>

          {mutation.isError && (
            <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>
          )}

          <TextField
            label="Alasan pembatalan"
            required
            multiline
            minRows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isPending}>
          Kembali
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleSubmit}
          disabled={reason.trim() === "" || mutation.isPending}
        >
          {mutation.isPending ? "Membatalkan..." : "Batalkan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
