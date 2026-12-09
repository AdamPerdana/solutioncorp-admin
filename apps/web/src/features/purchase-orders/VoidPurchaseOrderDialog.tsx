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
import { useVoidPurchaseOrder } from "./queries";
import type { PurchaseOrderDetail } from "./types";

type Props = {
  open: boolean;
  purchaseOrder: PurchaseOrderDetail;
  onClose: () => void;
  onVoided: () => void;
};

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal membatalkan PO, coba lagi.";
}

export default function VoidPurchaseOrderDialog({
  open,
  purchaseOrder,
  onClose,
  onVoided,
}: Props) {
  const [reason, setReason] = useState("");
  const mutation = useVoidPurchaseOrder();

  function handleClose() {
    setReason("");
    mutation.reset();
    onClose();
  }

  function handleSubmit() {
    mutation.mutate(
      { id: purchaseOrder.id, reason: reason.trim() },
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
      <DialogTitle>Batalkan {purchaseOrder.number}?</DialogTitle>

      <DialogContent>
        <Stack spacing={2}>
          <DialogContentText>
            Stok produk di PO ini akan dikurangi lagi. PO yang sudah batal tidak
            bisa dikembalikan.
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
          {mutation.isPending ? "Membatalkan..." : "Batalkan PO"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
