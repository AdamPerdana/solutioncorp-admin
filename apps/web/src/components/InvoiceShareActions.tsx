import LinkOutlined from "@mui/icons-material/LinkOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import {
  Box,
  Button,
  IconButton,
  Link,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState, type MouseEvent } from "react";
import { Link as RouterLink } from "react-router";
import { ROUTES } from "../config/routes";
import { useCompanyProfile } from "../lib/companyProfile";
import {
  invoicePdfFileName,
  invoicePdfUrl,
  linkMessage,
  pdfMessage,
  type ShareableInvoice,
} from "../lib/invoiceShare";
import { canShareFiles } from "../lib/share";
import { whatsAppLink } from "../lib/whatsapp";

type Props = {
  invoice: ShareableInvoice;
  // telepon customer terbaru (pemanggil yang tentukan)
  phone: string | null;
  // buttons = detail penjualan, small = kartu piutang, icon = baris daftar
  variant: "buttons" | "small" | "icon";
};

const NEW_TAB = { target: "_blank", rel: "noopener" };

async function fetchPdf(invoice: ShareableInvoice) {
  const response = await fetch(invoicePdfUrl(invoice.id));
  if (!response.ok) throw new Error("PDF gagal dibuat");
  return response.blob();
}

export default function InvoiceShareActions({
  invoice,
  phone,
  variant,
}: Props) {
  const profile = useCompanyProfile();
  const [notice, setNotice] = useState<string | null>(null);

  // belum punya nomor / batal / profil kosong → ga ada yang dikirim
  if (!invoice.number || invoice.voidedAt || !profile.data) return null;

  const linkHref = whatsAppLink(
    phone ?? "",
    linkMessage(invoice, profile.data.name),
  );

  // HP: menu Bagikan, laptop: buka chat + unduh PDF
  async function sendPdf() {
    if (canShareFiles) {
      try {
        const blob = await fetchPdf(invoice);
        const file = new File([blob], invoicePdfFileName(invoice), {
          type: "application/pdf",
        });
        await navigator.share({ files: [file], text: pdfMessage(invoice) });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setNotice("Gagal menyiapkan PDF, coba lagi");
      }
      return;
    }

    // chat dibuka duluan (sebelum await) biar ga diblok popup blocker
    const chatHref = whatsAppLink(phone ?? "", pdfMessage(invoice));
    if (chatHref) window.open(chatHref, "_blank", "noopener");

    try {
      const blob = await fetchPdf(invoice);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = invoicePdfFileName(invoice);
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice("PDF terunduh, lampirkan di chat WhatsApp");
    } catch {
      setNotice("Gagal mengunduh PDF, coba lagi");
    }
  }

  if (variant === "icon") {
    if (!linkHref) return null;
    return (
      <Tooltip title="Kirim link">
        <IconButton
          size="small"
          aria-label="Kirim link via WhatsApp"
          href={linkHref}
          {...NEW_TAB}
          onClick={(event: MouseEvent) => event.stopPropagation()}
          sx={{ color: "success.main" }}
        >
          <LinkOutlined fontSize="small" />
        </IconButton>
      </Tooltip>
    );
  }

  // kartu piutang: abu-abu, biar tombol Tagih yang paling menonjol
  if (variant === "small") {
    return (
      <>
        <Button
          size="small"
          color="inherit"
          startIcon={<LinkOutlined />}
          sx={{ color: "text.secondary" }}
          href={linkHref ?? undefined}
          disabled={!linkHref}
          {...NEW_TAB}
        >
          Kirim link
        </Button>
        <Button
          size="small"
          color="inherit"
          startIcon={<PictureAsPdfOutlined />}
          sx={{ color: "text.secondary" }}
          onClick={sendPdf}
          disabled={!linkHref}
        >
          Kirim PDF
        </Button>
        <Snackbar
          open={notice !== null}
          autoHideDuration={3000}
          onClose={() => setNotice(null)}
          message={notice}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        />
      </>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", sm: "auto auto" },
          gap: 1,
          width: { xs: "100%", sm: "auto" },
        }}
      >
        <Button
          variant="contained"
          color="success"
          startIcon={<LinkOutlined />}
          href={linkHref ?? undefined}
          disabled={!linkHref}
          {...NEW_TAB}
        >
          Kirim link
        </Button>
        <Button
          variant="contained"
          color="success"
          startIcon={<PictureAsPdfOutlined />}
          onClick={sendPdf}
          disabled={!linkHref}
        >
          Kirim PDF
        </Button>
      </Box>

      {!linkHref && (
        <Typography variant="body2" color="warning.main" sx={{ width: "100%" }}>
          Nomor WA customer belum benar.{" "}
          <Link component={RouterLink} to={ROUTES.customers}>
            Edit customer
          </Link>
        </Typography>
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        message={notice}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </>
  );
}
