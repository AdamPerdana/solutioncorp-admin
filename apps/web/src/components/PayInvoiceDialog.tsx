import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { todayInJakarta } from "../lib/dates";
import { getErrorMessage } from "../lib/errors";
import { formatRupiah } from "../lib/format";

type Props = {
  open: boolean;
  invoice: { number: string | null; total: number; date: string };
  loading: boolean;
  error: unknown;
  onConfirm: (date: string) => void;
  onClose: () => void;
};

// dialog tanggal bayar, dipakai di detail penjualan & piutang
export default function PayInvoiceDialog({
  open,
  invoice,
  loading,
  error,
  onConfirm,
  onClose,
}: Props) {
  const today = todayInJakarta();
  const [date, setDate] = useState(today);

  // tanggal invoice "2026-12-10T00:00:00.000Z" → "2026-12-10"
  const minDate = invoice.date.slice(0, 10);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Tandai lunas?</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>
            {invoice.number} · <b>{formatRupiah(invoice.total)}</b>
          </Typography>

          {error !== null && (
            <Alert severity="error">
              {getErrorMessage(error, "Gagal menandai lunas, coba lagi.")}
            </Alert>
          )}

          <TextField
            label="Tanggal bayar"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            helperText="Ganti kalau transfernya bukan hari ini"
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: minDate, max: today },
            }}
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Kembali
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={() => onConfirm(date)}
          disabled={date === "" || loading}
        >
          {loading ? "Menyimpan..." : "Tandai lunas"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
