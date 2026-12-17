import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import WhatsApp from "@mui/icons-material/WhatsApp";
import {
  Box,
  Button,
  Chip,
  Divider,
  Link,
  Paper,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router";
import InvoiceShareActions from "../../components/InvoiceShareActions";
import { ROUTES, salesInvoiceDetailPath } from "../../config/routes";
import type { CompanyProfileSummary } from "../../lib/companyProfile";
import { formatDate, formatRupiah } from "../../lib/format";
import { collectionMessage } from "../../lib/invoiceShare";
import { whatsAppLink } from "../../lib/whatsapp";
import type { ReceivableCustomer, ReceivableInvoice } from "./types";

type Props = {
  customer: ReceivableCustomer;
  company: CompanyProfileSummary | null;
  onPay: (invoice: ReceivableInvoice) => void;
};

const NEW_TAB = { target: "_blank", rel: "noopener" };

// dari detail invoice, tombol kembali → Piutang
const BACK_TO_RECEIVABLES = {
  backTo: { path: ROUTES.receivables, label: "Piutang" },
};

// keterangan internal (cuma admin yang lihat)
function invoiceStatus(invoice: ReceivableInvoice) {
  if (invoice.daysOverdue > 0) {
    return { text: `Telat ${invoice.daysOverdue} hari`, color: "error.main" };
  }
  if (invoice.isDue) {
    return { text: "Jatuh tempo hari ini", color: "warning.main" };
  }
  return {
    text: `Tempo s/d ${formatDate(invoice.dueDate)}`,
    color: "text.secondary",
  };
}

export default function ReceivableCustomerCard({
  customer,
  company,
  onPay,
}: Props) {
  // yang ditagih cuma yang sudah jatuh tempo
  const dueInvoices = customer.invoices.filter((invoice) => invoice.isDue);
  const isLate = customer.overdueTotal > 0;

  const collectHref =
    company && dueInvoices.length > 0
      ? whatsAppLink(
          customer.phone ?? "",
          collectionMessage(customer.customerName, dueInvoices, company),
        )
      : null;

  return (
    <Paper sx={{ p: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }} noWrap>
            {customer.customerName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {customer.invoices.length} invoice
            {customer.phone && ` · ${customer.phone}`}
          </Typography>
        </Box>
        <Box sx={{ textAlign: "right" }}>
          <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
            {formatRupiah(customer.total)}
          </Typography>
          {isLate && <Chip label="Telat" color="error" size="small" />}
        </Box>
      </Box>

      {customer.invoices.map((invoice) => {
        const status = invoiceStatus(invoice);

        return (
          <Box key={invoice.id}>
            <Divider sx={{ my: 1.5 }} />
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Link
                  component={RouterLink}
                  to={salesInvoiceDetailPath(invoice.id)}
                  state={BACK_TO_RECEIVABLES}
                  sx={{ wordBreak: "break-all" }}
                >
                  {invoice.number}
                </Link>
                <Typography variant="body2" sx={{ color: status.color }}>
                  {status.text}
                </Typography>
              </Box>
              <Typography sx={{ whiteSpace: "nowrap" }}>
                {formatRupiah(invoice.total)}
              </Typography>
            </Box>

            {/* kirim link / PDF + tandai lunas */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 1,
                mt: 1,
              }}
            >
              <InvoiceShareActions
                invoice={{
                  ...invoice,
                  customerName: customer.customerName,
                  paidAt: null,
                  voidedAt: null,
                }}
                phone={customer.phone}
                variant="small"
              />
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<CheckCircleOutlined />}
                onClick={() => onPay(invoice)}
                sx={{ ml: { sm: "auto" } }}
              >
                Tandai lunas
              </Button>
            </Box>
          </Box>
        );
      })}

      <Divider sx={{ my: 1.5 }} />
      {dueInvoices.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Belum ada yang jatuh tempo
        </Typography>
      ) : (
        <>
          {/* satu-satunya tombol berwarna di kartu = aksi utama */}
          <Button
            fullWidth
            variant="contained"
            startIcon={<WhatsApp />}
            href={collectHref ?? undefined}
            {...NEW_TAB}
            disabled={!collectHref}
          >
            Tagih {customer.customerName} ({dueInvoices.length} invoice)
          </Button>
          {!collectHref && company && (
            <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
              Nomor WA customer belum benar
            </Typography>
          )}
        </>
      )}
    </Paper>
  );
}
