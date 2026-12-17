import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { todayInJakarta } from "../../lib/dates";
import { useDeliverSalesInvoice } from "./queries";
import type { SalesInvoiceDetail } from "./types";

type Props = {
  open: boolean;
  invoice: SalesInvoiceDetail;
  onClose: () => void;
  onDelivered: (saved: SalesInvoiceDetail) => void;
};

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menandai terkirim, coba lagi.";
}

export default function DeliverSalesInvoiceDialog({
  open,
  invoice,
  onClose,
  onDelivered,
}: Props) {
  const [date, setDate] = useState(todayInJakarta);
  const [paid, setPaid] = useState(false);
  const mutation = useDeliverSalesInvoice();

  function handleClose() {
    mutation.reset();
    onClose();
  }

  function handleSubmit() {
    mutation.mutate(
      { id: invoice.id, input: { date, paid } },
      { onSuccess: onDelivered },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Tandai pesanan terkirim</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {mutation.isError && (
            <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>
          )}

          <TextField
            label="Tanggal kirim"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {!invoice.paidAt && (
            <FormControlLabel
              control={
                <Switch
                  checked={paid}
                  onChange={(e) => setPaid(e.target.checked)}
                />
              }
              label="Sudah dibayar"
            />
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={mutation.isPending}>
          Kembali
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={date === "" || mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Tandai terkirim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
