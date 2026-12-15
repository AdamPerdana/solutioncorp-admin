import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import LinkOffOutlined from "@mui/icons-material/LinkOffOutlined";
import SearchOffOutlined from "@mui/icons-material/SearchOffOutlined";
import {
  Box,
  CircularProgress,
  CssBaseline,
  ThemeProvider,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useParams } from "react-router";
import { whatsAppLink } from "../../lib/whatsapp";
import PublicInvoiceMessage from "./PublicInvoiceMessage";
import PublicInvoiceView from "./PublicInvoiceView";
import publicTheme from "./publicTheme";
import { usePublicInvoice } from "./queries";
import type { LinkClosedInfo } from "./types";

function PageContent({ token }: { token: string }) {
  const { data, isLoading, error } = usePublicInvoice(token);

  if (isLoading) {
    return (
      <Box sx={{ textAlign: "center", pt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (data) return <PublicInvoiceView token={token} invoice={data} />;

  const status = isAxiosError(error) ? error.response?.status : undefined;

  // 410: lunas lebih dari 3 hari → tombol minta salinan lewat WA
  if (status === 410 && isAxiosError<LinkClosedInfo>(error)) {
    const info = error.response!.data;
    const href = whatsAppLink(
      info.company.phone,
      `Halo ${info.company.name}, saya ingin meminta salinan invoice ${info.invoiceNumber}.`,
    );
    return (
      <PublicInvoiceMessage
        icon={<LinkOffOutlined fontSize="inherit" />}
        title="Link sudah tidak berlaku"
        message={info.message}
        companyName={info.company.name}
        action={href ? { label: "Minta salinan invoice", href } : undefined}
      />
    );
  }

  if (status === 404) {
    return (
      <PublicInvoiceMessage
        icon={<SearchOffOutlined fontSize="inherit" />}
        title="Invoice tidak ditemukan"
        message="Periksa kembali link yang Anda terima, atau hubungi pengirim invoice."
      />
    );
  }

  return (
    <PublicInvoiceMessage
      icon={<ErrorOutlineOutlined fontSize="inherit" />}
      title="Invoice belum bisa dibuka"
      message="Coba muat ulang halaman beberapa saat lagi."
    />
  );
}

// halaman untuk customer: tanpa login, tema terang
export default function PublicInvoicePage() {
  const { token = "" } = useParams();

  return (
    <ThemeProvider theme={publicTheme}>
      <CssBaseline />
      {/* jangan sampai masuk hasil pencarian Google */}
      <meta name="robots" content="noindex, nofollow" />
      <title>Invoice</title>
      <Box sx={{ maxWidth: 480, mx: "auto", px: 2, py: 3 }}>
        <PageContent token={token} />
      </Box>
    </ThemeProvider>
  );
}
