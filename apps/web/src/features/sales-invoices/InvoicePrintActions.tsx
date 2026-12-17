import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import PrintOutlined from "@mui/icons-material/PrintOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { Alert, Box, Button, IconButton, Link, Tooltip } from "@mui/material";
import type { MouseEvent } from "react";
import { Link as RouterLink } from "react-router";
import { ROUTES } from "../../config/routes";
import { useCompanyProfile } from "../../lib/companyProfile";
import { invoicePdfUrl } from "../../lib/invoiceShare";
import { deliveryNotePdfUrl } from "./api";
import type { SalesInvoice } from "./types";

type Props = {
  invoice: SalesInvoice;
  variant: "buttons" | "icons";
};

const NEW_TAB = { target: "_blank", rel: "noopener" };

// klik ikon di baris daftar detail tidak terbuka
function stopRowClick(event: MouseEvent) {
  event.stopPropagation();
}

export default function InvoicePrintActions({ invoice, variant }: Props) {
  const profile = useCompanyProfile();

  // pesanan kirim nanti belum punya nomor → belum bisa dicetak
  if (!invoice.number || profile.isLoading) return null;

  if (!profile.data) {
    if (variant === "icons") return null;
    return (
      <Alert
        severity="warning"
        icon={<WarningAmberOutlined />}
        sx={{ width: "100%" }}
      >
        Isi Profil Perusahaan dulu untuk mencetak.{" "}
        <Link component={RouterLink} to={ROUTES.companyProfile}>
          Buka pengaturan
        </Link>
      </Alert>
    );
  }

  if (variant === "icons") {
    return (
      <Box sx={{ display: "flex" }} onClick={stopRowClick}>
        <Tooltip title="Invoice">
          <IconButton
            size="small"
            aria-label="Cetak invoice"
            href={invoicePdfUrl(invoice.id)}
            {...NEW_TAB}
          >
            <PrintOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Surat jalan">
          <IconButton
            size="small"
            aria-label="Cetak surat jalan"
            href={deliveryNotePdfUrl(invoice.id)}
            {...NEW_TAB}
          >
            <LocalShippingOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr 1fr", sm: "auto auto" },
        gap: 1,
        width: { xs: "100%", sm: "auto" },
      }}
    >
      <Button
        variant="outlined"
        startIcon={<PrintOutlined />}
        href={invoicePdfUrl(invoice.id)}
        {...NEW_TAB}
      >
        Invoice
      </Button>
      <Button
        variant="outlined"
        startIcon={<LocalShippingOutlined />}
        href={deliveryNotePdfUrl(invoice.id)}
        {...NEW_TAB}
      >
        Surat jalan
      </Button>
    </Box>
  );
}
