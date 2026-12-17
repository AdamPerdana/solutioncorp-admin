import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Link,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import ConfirmDialog from "../../components/ConfirmDialog";
import DeliverInvoiceDialog from "../../components/DeliverInvoiceDialog";
import InvoiceShareActions from "../../components/InvoiceShareActions";
import PayInvoiceDialog from "../../components/PayInvoiceDialog";
import {
  purchaseOrderDetailPath,
  ROUTES,
  type BackTo,
} from "../../config/routes";
import { formatDate, formatDateTime, formatRupiah } from "../../lib/format";
import InvoicePrintActions from "./InvoicePrintActions";
import { getFulfillmentLabel, getPaymentLabel } from "./invoiceStatus";
import {
  useDeliverSalesInvoice,
  usePaySalesInvoice,
  useRegenerateLink,
  useSalesInvoice,
} from "./queries";
import SalesInvoiceStatusChip from "./SalesInvoiceStatusChip";
import VoidSalesInvoiceDialog from "./VoidSalesInvoiceDialog";

// 1 baris info: label kecil di atas, isi di bawah
function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Box>{children}</Box>
    </Box>
  );
}

function TotalLine({
  label,
  value,
  bold,
}: {
  label: string;
  value: number;
  bold?: boolean;
}) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
      <Typography variant={bold ? "h6" : "body1"}>{label}</Typography>
      <Typography variant={bold ? "h6" : "body1"}>
        {formatRupiah(value)}
      </Typography>
    </Box>
  );
}

export default function SalesInvoiceDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const id = Number(params.id);

  // baru disimpan dari POS → popup sebentar + tombol kembali ke POS
  const justCreated = Boolean(location.state?.justCreated);
  const [showSaved, setShowSaved] = useState(justCreated);

  // tombol kembali ikut halaman asal, default Daftar penjualan
  const backTo: BackTo = justCreated
    ? { path: ROUTES.pos, label: "Penjualan baru" }
    : (location.state?.backTo ?? {
        path: ROUTES.sales,
        label: "Daftar penjualan",
      });

  const [deliverOpen, setDeliverOpen] = useState(false);
  const deliver = useDeliverSalesInvoice();
  const [voidOpen, setVoidOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [regenerateOpen, setRegenerateOpen] = useState(false);
  const regenerate = useRegenerateLink();
  const [payOpen, setPayOpen] = useState(false);
  const pay = usePaySalesInvoice();

  const { data: invoice, isLoading, isError } = useSalesInvoice(id);

  if (isLoading) {
    return <Typography>Memuat penjualan...</Typography>;
  }

  if (isError || !invoice) {
    return <Typography>Penjualan tidak ditemukan</Typography>;
  }

  const isScheduled = invoice.status === "SCHEDULED";
  const isVoided = invoice.voidedAt !== null;
  // sudah terkirim tapi belum dibayar → bisa ditandai lunas
  const canPay = !isVoided && !isScheduled && invoice.paidAt === null;

  return (
    <Box sx={{ maxWidth: 900 }}>
      <Button
        startIcon={<ArrowBackOutlined />}
        onClick={() => navigate(backTo.path)}
        sx={{ mb: 2 }}
      >
        {backTo.label}
      </Button>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ wordBreak: "break-all" }}>
            {invoice.number ?? "Pesanan kirim nanti"}
          </Typography>
          <Typography color="text.secondary">
            {invoice.customerName} · {formatDate(invoice.date)}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          {invoice.isDropship && (
            <Chip label="Dropship" size="small" variant="outlined" />
          )}
          <SalesInvoiceStatusChip invoice={invoice} />
        </Box>
      </Box>

      {/* kirim + cetak: sebaris di laptop, bertumpuk 2-2 di HP */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
        <InvoiceShareActions
          invoice={invoice}
          phone={invoice.customer?.phone ?? invoice.customerPhone}
          variant="buttons"
        />
        <InvoicePrintActions invoice={invoice} variant="buttons" />
      </Box>

      {isVoided && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Dibatalkan {formatDate(invoice.voidedAt!)}: {invoice.voidReason}
        </Alert>
      )}

      <Paper sx={{ p: 2, mt: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <InfoItem label="Customer">
            <Typography>{invoice.customerName}</Typography>
            {invoice.customerPhone && (
              <Typography variant="body2" color="text.secondary">
                {invoice.customerPhone}
              </Typography>
            )}
          </InfoItem>

          <InfoItem label="Dikirim dari">
            <Typography>{getFulfillmentLabel(invoice)}</Typography>
            {invoice.dropshipOrder && (
              <Link
                component={RouterLink}
                to={purchaseOrderDetailPath(invoice.dropshipOrder.id)}
                variant="body2"
              >
                {invoice.dropshipOrder.number} ·{" "}
                {invoice.dropshipOrder.supplierName}
              </Link>
            )}
            {invoice.deliveredAt && (
              <Typography variant="body2" color="text.secondary">
                Terkirim {formatDateTime(invoice.deliveredAt)}
              </Typography>
            )}
          </InfoItem>

          <InfoItem label="Pembayaran">
            <Typography>{getPaymentLabel(invoice)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {invoice.paidAt
                ? `Dibayar ${formatDateTime(invoice.paidAt)}`
                : isScheduled
                  ? "Jatuh tempo dihitung saat dikirim"
                  : `Jatuh tempo ${formatDate(invoice.dueDate)}`}
            </Typography>
          </InfoItem>

          <InfoItem label="Alamat kirim">
            <Typography sx={{ whiteSpace: "pre-line" }}>
              {invoice.shippingAddress ?? "—"}
            </Typography>
          </InfoItem>
        </Box>
      </Paper>

      <Paper sx={{ p: 2, mt: 2 }}>
        {invoice.items.map((item, index) => (
          <Box key={item.id}>
            {index > 0 && <Divider sx={{ my: 1.5 }} />}
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography>{item.productName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.sku} · {item.qty} × {formatRupiah(item.price)}
                </Typography>
              </Box>
              <Typography sx={{ whiteSpace: "nowrap" }}>
                {formatRupiah(item.subtotal)}
              </Typography>
            </Box>
          </Box>
        ))}

        <Divider sx={{ my: 2 }} />
        <Box sx={{ ml: "auto", maxWidth: 320 }}>
          <TotalLine label="Subtotal" value={invoice.subtotal} />
          <TotalLine label="Ongkir" value={invoice.shippingCost} />
          <TotalLine label="Total" value={invoice.total} bold />
        </Box>
      </Paper>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Dibuat oleh {invoice.createdBy.name} ·{" "}
        {formatDateTime(invoice.createdAt)}
      </Typography>

      {!isVoided && (
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            mt: 3,
          }}
        >
          {isScheduled && (
            <Button
              variant="contained"
              startIcon={<LocalShippingOutlined />}
              onClick={() => setDeliverOpen(true)}
            >
              Tandai terkirim
            </Button>
          )}
          {canPay && (
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleOutlined />}
              onClick={() => setPayOpen(true)}
            >
              Tandai lunas
            </Button>
          )}
          <Button
            variant="outlined"
            color="error"
            startIcon={<BlockOutlined />}
            onClick={() => setVoidOpen(true)}
          >
            Batalkan
          </Button>
          {invoice.number && (
            <Button
              size="small"
              color="inherit"
              startIcon={<RefreshOutlined />}
              onClick={() => setRegenerateOpen(true)}
              sx={{ ml: { sm: "auto" }, color: "text.secondary" }}
            >
              Buat link baru
            </Button>
          )}
        </Box>
      )}

      <PayInvoiceDialog
        key={String(payOpen)}
        open={payOpen}
        invoice={invoice}
        loading={pay.isPending}
        error={pay.error}
        onClose={() => {
          setPayOpen(false);
          pay.reset();
        }}
        onConfirm={(date) =>
          pay.mutate(
            { id: invoice.id, date },
            {
              onSuccess: () => {
                setPayOpen(false);
                setNotice(`${invoice.number} lunas`);
              },
            },
          )
        }
      />

      <ConfirmDialog
        open={regenerateOpen}
        title="Buat link baru?"
        message={`Link lama untuk ${invoice.number} langsung tidak bisa dibuka lagi. Kirim ulang link baru ke customer setelah ini.`}
        confirmLabel="Buat link baru"
        loading={regenerate.isPending}
        onCancel={() => setRegenerateOpen(false)}
        onConfirm={() =>
          regenerate.mutate(invoice.id, {
            onSuccess: () => {
              setRegenerateOpen(false);
              setNotice("Link baru dibuat, kirim ulang ke customer");
            },
          })
        }
      />

      {isScheduled && deliverOpen && (
        <DeliverInvoiceDialog
          open
          order={{
            customerName: invoice.customerName,
            total: invoice.total,
            isPaid: invoice.paidAt !== null,
          }}
          loading={deliver.isPending}
          error={deliver.error}
          onClose={() => {
            setDeliverOpen(false);
            deliver.reset();
          }}
          onConfirm={(input) =>
            deliver.mutate(
              { id: invoice.id, input },
              {
                onSuccess: (saved) => {
                  setDeliverOpen(false);
                  setNotice(`Terkirim · ${saved.number}`);
                },
              },
            )
          }
        />
      )}

      <VoidSalesInvoiceDialog
        open={voidOpen}
        invoice={invoice}
        onClose={() => setVoidOpen(false)}
        onVoided={() => {
          setVoidOpen(false);
          setShowSaved(false);
          setNotice("Penjualan dibatalkan");
        }}
      />

      <Snackbar
        open={showSaved}
        autoHideDuration={3000}
        onClose={() => setShowSaved(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setShowSaved(false)}
        >
          {isScheduled ? "Pesanan tersimpan" : "Penjualan tersimpan"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice}
        </Alert>
      </Snackbar>
    </Box>
  );
}
