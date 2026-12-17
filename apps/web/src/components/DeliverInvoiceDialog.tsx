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
  Typography,
} from "@mui/material";
import { useState } from "react";
import { todayInJakarta } from "../lib/dates";
import { getErrorMessage } from "../lib/errors";
import { formatRupiah } from "../lib/format";

export type DeliverInput = { date: string; paid: boolean };

type Props = {
  open: boolean;
  order: { customerName: string; total: number; isPaid: boolean };
  loading: boolean;
  error: unknown;
  onConfirm: (input: DeliverInput) => void;
  onClose: () => void;
};

// dialog tanggal kirim, dipakai di detail penjualan & pengiriman
export default function DeliverInvoiceDialog({
  open,
  order,
  loading,
  error,
  onConfirm,
  onClose,
}: Props) {
  const [date, setDate] = useState(todayInJakarta);
  const [paid, setPaid] = useState(false);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Tandai terkirim</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            {order.customerName} · <b>{formatRupiah(order.total)}</b>
          </Typography>

          {error !== null && (
            <Alert severity="error">
              {getErrorMessage(error, "Gagal menandai terkirim, coba lagi.")}
            </Alert>
          )}

          <TextField
            label="Tanggal kirim"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {!order.isPaid && (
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
        <Button onClick={onClose} disabled={loading}>
          Kembali
        </Button>
        <Button
          variant="contained"
          onClick={() => onConfirm({ date, paid })}
          disabled={date === "" || loading}
        >
          {loading ? "Menyimpan..." : "Tandai terkirim"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
