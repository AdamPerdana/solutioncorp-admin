import CheckOutlined from "@mui/icons-material/CheckOutlined";
import {
  Alert,
  Box,
  Button,
  Link,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link as RouterLink } from "react-router";
import ConfirmDialog from "../../components/ConfirmDialog";
import {
  ROUTES,
  salesInvoiceDetailPath,
  type BackTo,
} from "../../config/routes";
import { todayInJakarta } from "../../lib/dates";
import { getErrorMessage } from "../../lib/errors";
import { formatDate, formatRupiah } from "../../lib/format";
import MarketplaceCart from "./MarketplaceCart";
import MarketplaceCatalog, { type Source } from "./MarketplaceCatalog";
import {
  useAddToCart,
  useCart,
  useMarketplaceProducts,
  useMarketplaceSuppliers,
  useRemoveCartLine,
  useSettleCart,
  useUpdateCartLine,
} from "./queries";
import type { SettledInvoice } from "./types";

const BACK_TO: BackTo = { path: ROUTES.marketplace, label: "Marketplace" };

export default function MarketplacePage() {
  const today = todayInJakarta();
  const [source, setSource] = useState<Source>({
    dropship: false,
    supplier: null,
  });
  const [date, setDate] = useState(today);
  const [confirming, setConfirming] = useState(false);
  const [settled, setSettled] = useState<SettledInvoice[]>([]);
  const [error, setError] = useState<string | null>(null);

  const cart = useCart();
  const products = useMarketplaceProducts();
  const suppliers = useMarketplaceSuppliers();
  const addMutation = useAddToCart();
  const updateMutation = useUpdateCartLine();
  const removeMutation = useRemoveCartLine();
  const settleMutation = useSettleCart();

  if (cart.isLoading || products.isLoading || suppliers.isLoading) {
    return <Typography>Memuat data...</Typography>;
  }
  if (cart.isError || !cart.data) {
    return <Typography>Gagal memuat keranjang</Typography>;
  }

  const { lines, totalQty, total } = cart.data;
  const showError = (err: unknown) =>
    setError(getErrorMessage(err, "Gagal menyimpan, coba lagi."));

  const inCart = new Map<number, number>();
  for (const line of lines) {
    if (!line.supplier) inCart.set(line.product.id, line.qty);
  }

  const warehouseQty = lines
    .filter((line) => !line.supplier)
    .reduce((sum, line) => sum + line.qty, 0);
  const supplierNames = [
    ...new Set(lines.flatMap((line) => line.supplier?.name ?? [])),
  ];
  const short = lines.find(
    (line) => !line.supplier && line.qty > line.product.stock,
  );

  let blocker: string | null = null;
  if (lines.length === 0) blocker = "Keranjang masih kosong";
  else if (short) blocker = `Stok ${short.product.name} tidak cukup`;
  else if (!date || date > today) blocker = "Cek tanggal rekap";

  const parts = [];
  if (warehouseQty > 0) {
    parts.push(`1 rekap gudang (${warehouseQty} pcs, stok berkurang)`);
  }
  if (supplierNames.length > 0) {
    parts.push(
      `${supplierNames.length} rekap dropship + hutang ke ${supplierNames.join(", ")}`,
    );
  }

  return (
    <Box>
      <Typography variant="h4">Marketplace</Typography>

      {settled.length > 0 && (
        <Alert severity="success" onClose={() => setSettled([])} sx={{ mt: 2 }}>
          Rekap tersimpan:{" "}
          {settled.map((invoice, index) => (
            <span key={invoice.id}>
              {index > 0 && ", "}
              <Link
                component={RouterLink}
                to={salesInvoiceDetailPath(invoice.id)}
                state={{ backTo: BACK_TO }}
              >
                {invoice.number}
              </Link>
              {invoice.supplierName && ` (${invoice.supplierName})`}
            </span>
          ))}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1fr) minmax(0, 1.4fr)",
          },
          gap: 2,
          mt: 3,
          alignItems: "start",
        }}
      >
        <Paper sx={{ p: 2 }}>
          <MarketplaceCatalog
            products={products.data ?? []}
            suppliers={suppliers.data ?? []}
            source={source}
            inCart={inCart}
            adding={addMutation.isPending}
            onSourceChange={setSource}
            onAdd={(productId, qty) =>
              addMutation.mutate(
                {
                  productId,
                  qty,
                  supplierId: source.dropship ? source.supplier?.id : undefined,
                },
                { onError: showError },
              )
            }
          />
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              mb: 2,
            }}
          >
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="body2" color="text.secondary">
                Total sementara
              </Typography>
              <Typography variant="h6">{formatRupiah(total)}</Typography>
            </Box>
          </Box>

          <MarketplaceCart
            lines={lines}
            onUpdate={(id, input) =>
              updateMutation.mutate({ id, ...input }, { onError: showError })
            }
            onRemove={(id) => removeMutation.mutate(id, { onError: showError })}
          />

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
              mt: 3,
            }}
          >
            <TextField
              label="Tanggal rekap"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: today },
              }}
            />
            <Button
              variant="contained"
              size="large"
              startIcon={<CheckOutlined />}
              onClick={() => setConfirming(true)}
              disabled={blocker !== null}
              sx={{ flex: 1 }}
            >
              Selesai & simpan ({totalQty} pcs)
            </Button>
          </Box>
          {blocker && lines.length > 0 && (
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              {blocker}
            </Typography>
          )}
        </Paper>
      </Box>

      <ConfirmDialog
        open={confirming}
        title={`Rekap ${date ? formatDate(date) : ""}`}
        message={`Semua penjualan marketplace di keranjang akan di simpan
        dengan total ${formatRupiah(total)}.`}
        confirmLabel="Konfirmasi & simpan"
        loading={settleMutation.isPending}
        onCancel={() => setConfirming(false)}
        onConfirm={() =>
          settleMutation.mutate(date, {
            onSuccess: (invoices) => {
              setSettled(invoices);
              setConfirming(false);
              setDate(todayInJakarta());
            },
            onError: (err) => {
              setConfirming(false);
              showError(err);
            },
          })
        }
      />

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
