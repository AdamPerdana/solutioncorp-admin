import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import {
  Box,
  Button,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import type { ReactNode } from "react";
import { formatRupiah } from "../../lib/format";
import { transferNote } from "./payableHelpers";
import type { PayableSupplier } from "./types";

type Props = {
  suppliers: PayableSupplier[];
  onCopy: (text: string, label: string) => void;
  // batal 1 supplier = semua PO-nya balik ke Belum dibayar
  onUnprocess: (supplier: PayableSupplier) => void;
};

// 1 kotak isian KlikBCA + tombol salin
function CopyField({
  label,
  value,
  children,
  onCopy,
}: {
  label: string;
  value: string;
  children: ReactNode;
  onCopy: (text: string, label: string) => void;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        bgcolor: "action.hover",
        borderRadius: 1,
        px: 1.5,
        py: 0.5,
        minWidth: 0,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Box sx={{ wordBreak: "break-word" }}>{children}</Box>
      </Box>
      <Tooltip title={`Salin ${label.toLowerCase()}`}>
        <IconButton size="small" onClick={() => onCopy(value, label)}>
          <ContentCopyOutlined fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

export default function PayablesQueuedTab({
  suppliers,
  onCopy,
  onUnprocess,
}: Props) {
  if (suppliers.length === 0) {
    return (
      <Typography color="text.secondary">
        Belum ada yang diproses. Centang PO di tab Belum dibayar.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {suppliers.map((supplier) => {
        const note = transferNote(supplier.orders);

        return (
          <Paper key={supplier.supplierId} sx={{ p: 2 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography sx={{ fontWeight: 600 }}>
                {supplier.supplierName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {supplier.orders.length} PO
              </Typography>
            </Box>

            {/* HP: bertumpuk, laptop: 3 kolom */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1.4fr 1fr 1.4fr" },
                gap: 1,
              }}
            >
              <CopyField
                label="Rekening"
                value={supplier.bankAccount}
                onCopy={onCopy}
              >
                <Typography>{supplier.bankAccount}</Typography>
              </CopyField>
              <CopyField
                label="Nominal"
                value={String(supplier.total)}
                onCopy={onCopy}
              >
                <Typography sx={{ fontWeight: 600 }}>
                  {formatRupiah(supplier.total)}
                </Typography>
              </CopyField>
              <CopyField label="Berita" value={note} onCopy={onCopy}>
                <Typography variant="body2">{note}</Typography>
              </CopyField>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
              <Button
                size="small"
                color="error"
                onClick={() => onUnprocess(supplier)}
              >
                Batalkan proses
              </Button>
            </Box>
          </Paper>
        );
      })}
    </Box>
  );
}
