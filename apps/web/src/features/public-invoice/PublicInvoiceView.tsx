import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import { formatDate, formatRupiah } from "../../lib/format";
import { pdfFileName, publicPdfUrl } from "./api";
import type { PublicInvoice } from "./types";

type Props = {
  token: string;
  invoice: PublicInvoice;
};

// cek sekali: HP ini bisa bagikan file? (laptop biasanya ga)
const canShareFiles =
  typeof navigator !== "undefined" &&
  typeof navigator.canShare === "function" &&
  navigator.canShare({
    files: [new File([""], "x.pdf", { type: "application/pdf" })],
  });

function statusChip(invoice: PublicInvoice) {
  if (invoice.voidedAt)
    return <Chip label="Dibatalkan" color="error" size="small" />;
  if (invoice.paidAt)
    return <Chip label="Lunas" color="success" size="small" />;
  return <Chip label="Belum dibayar" color="warning" size="small" />;
}

function InfoLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography>{children}</Typography>
    </Box>
  );
}

export default function PublicInvoiceView({ token, invoice }: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  const { company } = invoice;
  const isVoided = invoice.voidedAt !== null;

  function copyAccount() {
    navigator.clipboard
      ?.writeText(company.bankAccount)
      .then(() => setNotice("Nomor rekening disalin"))
      .catch(() => setNotice("Gagal menyalin, salin manual ya"));
  }

  // ambil PDF lalu buka menu Bagikan HP
  async function sharePdf() {
    try {
      const response = await fetch(publicPdfUrl(token));
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const file = new File([blob], pdfFileName(invoice), {
        type: "application/pdf",
      });
      await navigator.share({ files: [file], title: invoice.number });
    } catch (error) {
      // dibatalin sendiri sama customer → diam aja
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNotice("Gagal membagikan PDF, coba Unduh PDF");
    }
  }

  return (
    <>
      <Typography sx={{ fontWeight: 600, fontSize: 16 }}>
        {company.name}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {company.address} · {company.phone}
      </Typography>

      {isVoided && (
        <Alert severity="error" sx={{ mt: 2 }}>
          Invoice ini sudah <b>dibatalkan</b> dan tidak perlu dibayar.
        </Alert>
      )}

      <Paper
        variant="outlined"
        sx={{ p: 2, mt: 2, opacity: isVoided ? 0.75 : 1 }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography sx={{ fontWeight: 700 }}>INVOICE</Typography>
          {statusChip(invoice)}
        </Box>
        <Typography variant="body2" color="text.secondary">
          {invoice.number}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <InfoLine label="Kepada">
            <b>{invoice.customerName}</b>
            {invoice.customerAddress && (
              <>
                <br />
                {invoice.customerAddress}
              </>
            )}
          </InfoLine>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.5 }}>
          <InfoLine label="Tanggal">{formatDate(invoice.date)}</InfoLine>
          {!isVoided && (
            <Box sx={{ textAlign: "right" }}>
              {invoice.paidAt ? (
                <InfoLine label="Dibayar">
                  {formatDate(invoice.paidAt)}
                </InfoLine>
              ) : (
                <InfoLine label="Jatuh tempo">
                  <b>{formatDate(invoice.dueDate)}</b>
                </InfoLine>
              )}
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 1.5 }} />
        {invoice.items.map((item) => (
          <Box
            key={item.sku}
            sx={{ display: "flex", justifyContent: "space-between", py: 0.75 }}
          >
            <Box>
              <Typography>{item.productName}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.qty} × {formatRupiah(item.price)}
              </Typography>
            </Box>
            <Typography>{formatRupiah(item.subtotal)}</Typography>
          </Box>
        ))}

        <Divider sx={{ my: 1.5 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography color="text.secondary">Ongkir</Typography>
          <Typography color="text.secondary">
            {formatRupiah(invoice.shippingCost)}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
          <Typography sx={{ fontWeight: 700 }}>Total</Typography>
          <Typography sx={{ fontWeight: 700 }}>
            {formatRupiah(invoice.total)}
          </Typography>
        </Box>

        {!isVoided && (
          <Box sx={{ bgcolor: "#F3F6FA", borderRadius: 2, p: 1.5, mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Transfer ke
            </Typography>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>
                {company.bankName} {company.bankAccount}
              </Typography>
              <Button size="small" onClick={copyAccount}>
                Salin
              </Button>
            </Box>
            <Typography variant="body2">a/n {company.bankHolder}</Typography>
          </Box>
        )}
      </Paper>

      {invoice.linkExpiresAt && !isVoided && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center", mt: 1.5 }}
        >
          Link berlaku sampai {formatDate(invoice.linkExpiresAt)}
        </Typography>
      )}

      <Button
        variant={isVoided ? "outlined" : "contained"}
        size="large"
        fullWidth
        href={publicPdfUrl(token)}
        target="_blank"
        rel="noopener"
        sx={{ mt: 2 }}
      >
        Lihat PDF
      </Button>

      {!isVoided && (
        <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
          <Button
            variant="outlined"
            size="large"
            fullWidth
            href={publicPdfUrl(token, true)}
          >
            Unduh PDF
          </Button>
          {canShareFiles && (
            <Button
              variant="outlined"
              size="large"
              fullWidth
              onClick={sharePdf}
            >
              Bagikan
            </Button>
          )}
        </Box>
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={2500}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </>
  );
}
