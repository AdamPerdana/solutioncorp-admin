import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import {
  Alert,
  Box,
  Button,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import PayInvoiceDialog from "../../components/PayInvoiceDialog";
import { getErrorMessage } from "../../lib/errors";
import { formatRupiah } from "../../lib/format";
import { filterSuppliers, sumOrders } from "./payableHelpers";
import PayablesQueuedTab from "./PayablesQueuedTab";
import PayablesUnpaidTab from "./PayablesUnpaidTab";
import {
  usePayables,
  usePayPayables,
  useProcessPayables,
  useUnprocessPayables,
} from "./queries";
import type { PayableSupplier } from "./types";

type TabValue = "unpaid" | "queued";

function SummaryTile({
  label,
  value,
  note,
  color = "text.primary",
}: {
  label: string;
  value: number;
  note: string;
  color?: string;
}) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" sx={{ color: value > 0 ? color : undefined }}>
        {formatRupiah(value)}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {note}
      </Typography>
    </Paper>
  );
}

export default function PayablesPage() {
  const [tab, setTab] = useState<TabValue>("unpaid");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [payOpen, setPayOpen] = useState(false);
  const [unprocessing, setUnprocessing] = useState<PayableSupplier | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading, isError } = usePayables();
  const processMutation = useProcessPayables();
  const unprocessMutation = useUnprocessPayables();
  const payMutation = usePayPayables();

  if (isLoading) return <Typography>Memuat hutang...</Typography>;
  if (isError || !data) return <Typography>Gagal memuat hutang</Typography>;

  const unpaid = filterSuppliers(data.suppliers, false);
  const queued = filterSuppliers(data.suppliers, true);
  const queuedOrders = queued.flatMap((supplier) => supplier.orders);

  // cuma yang masih ada di tab Belum dibayar
  const chosen = unpaid
    .flatMap((supplier) => supplier.orders)
    .filter((order) => selected.has(order.id));

  function toggle(ids: number[], checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  function showError(err: unknown) {
    setError(getErrorMessage(err, "Gagal menyimpan, coba lagi."));
  }

  function processChosen() {
    processMutation.mutate(
      chosen.map((order) => order.id),
      {
        onSuccess: () => {
          setNotice(`${chosen.length} PO masuk daftar transfer`);
          setSelected(new Set());
          setTab("queued");
        },
        onError: showError,
      },
    );
  }

  // tanggal bayar paling awal = tanggal PO paling baru
  const latestDate = queuedOrders.reduce(
    (latest, order) => (order.date > latest ? order.date : latest),
    "",
  );

  return (
    <Box sx={{ maxWidth: 1000, pb: chosen.length > 0 ? 10 : 0 }}>
      <Typography variant="h4">Hutang</Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr 1fr" },
          gap: 2,
          mt: 3,
        }}
      >
        <SummaryTile
          label="Total hutang"
          value={data.summary.total}
          note={`${data.summary.supplierCount} supplier · ${data.summary.orderCount} PO`}
        />
        <SummaryTile
          label="Sedang diproses"
          value={data.summary.queuedTotal}
          note={`${data.summary.queuedCount} PO`}
          color="primary.main"
        />
        <SummaryTile
          label="Lebih dari 30 hari"
          value={data.summary.oldTotal}
          note={`${data.summary.oldCount} PO`}
          color="warning.main"
        />
      </Box>

      <Tabs
        value={tab}
        onChange={(_, value: TabValue) => setTab(value)}
        sx={{ mt: 3, mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="unpaid" label="Belum dibayar" />
        <Tab
          value="queued"
          label={
            queuedOrders.length > 0
              ? `Diproses (${queuedOrders.length})`
              : "Diproses"
          }
        />
      </Tabs>

      {tab === "unpaid" ? (
        <PayablesUnpaidTab
          suppliers={unpaid}
          selected={selected}
          onToggle={toggle}
        />
      ) : (
        <>
          <PayablesQueuedTab
            suppliers={queued}
            onCopy={(text, label) => {
              navigator.clipboard
                ?.writeText(text)
                .then(() => setNotice(`${label} disalin`))
                .catch(() => setError("Gagal menyalin, salin manual ya"));
            }}
            onUnprocess={setUnprocessing}
          />
          {queuedOrders.length > 0 && (
            <Button
              fullWidth
              size="large"
              variant="contained"
              startIcon={<CheckCircleOutlined />}
              onClick={() => setPayOpen(true)}
              sx={{ mt: 2 }}
            >
              Tandai lunas semua ({queuedOrders.length} PO)
            </Button>
          )}
        </>
      )}

      {/* bar bawah: muncul kalau ada PO dicentang */}
      {tab === "unpaid" && chosen.length > 0 && (
        <Paper
          elevation={6}
          sx={{
            position: "sticky",
            bottom: 16,
            mt: 2,
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          <Typography>
            {chosen.length} PO · <b>{formatRupiah(sumOrders(chosen))}</b>
          </Typography>
          <Button
            variant="contained"
            color="inherit"
            onClick={processChosen}
            disabled={processMutation.isPending}
            sx={{ color: "primary.main", bgcolor: "background.paper" }}
          >
            {processMutation.isPending ? "Memproses..." : "Proses bayar"}
          </Button>
        </Paper>
      )}

      <ConfirmDialog
        open={unprocessing !== null}
        title={`Batalkan Pembayaran ${unprocessing?.supplierName ?? ""}?`}
        message={`${unprocessing?.orders.length ?? 0} PO akan di batalkan, kembali ke Belum dibayar.`}
        confirmLabel="Ya, batalkan"
        confirmColor="error"
        loading={unprocessMutation.isPending}
        onCancel={() => setUnprocessing(null)}
        onConfirm={() => {
          if (!unprocessing) return;
          unprocessMutation.mutate(
            unprocessing.orders.map((order) => order.id),
            {
              onSuccess: () => {
                setNotice(
                  `${unprocessing.supplierName} kembali ke Belum dibayar`,
                );
                setUnprocessing(null);
              },
              onError: (err) => {
                setUnprocessing(null);
                showError(err);
              },
            },
          );
        }}
      />

      {payOpen && (
        <PayInvoiceDialog
          open
          invoice={{
            number: `${queuedOrders.length} PO`,
            total: sumOrders(queuedOrders),
            date: latestDate,
          }}
          loading={payMutation.isPending}
          error={payMutation.error}
          onClose={() => {
            setPayOpen(false);
            payMutation.reset();
          }}
          onConfirm={(date) =>
            payMutation.mutate(
              { ids: queuedOrders.map((order) => order.id), date },
              {
                onSuccess: () => {
                  setNotice(`${queuedOrders.length} PO lunas`);
                  setPayOpen(false);
                  setTab("unpaid");
                },
              },
            )
          }
        />
      )}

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

      <Snackbar
        open={error !== null}
        autoHideDuration={5000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" variant="filled" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
