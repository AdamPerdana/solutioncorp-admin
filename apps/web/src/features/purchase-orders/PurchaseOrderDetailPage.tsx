import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ROUTES, type BackTo } from "../../config/routes";
import { formatDate, formatRupiah } from "../../lib/format";
import PurchaseOrderStatusChip from "./PurchaseOrderStatusChip";
import { usePurchaseOrder } from "./queries";
import VoidPurchaseOrderDialog from "./VoidPurchaseOrderDialog";

export default function PurchaseOrderDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const id = Number(params.id);

  // tombol kembali ikut halaman asal (mis. Hutang), default Daftar PO
  const backTo: BackTo = location.state?.backTo ?? {
    path: ROUTES.purchaseOrders,
    label: "Daftar PO",
  };

  const [voidOpen, setVoidOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const { data: purchaseOrder, isLoading, isError } = usePurchaseOrder(id);

  if (isLoading) {
    return <Typography>Memuat purchase order...</Typography>;
  }

  if (isError || !purchaseOrder) {
    return <Typography>Purchase order tidak ditemukan</Typography>;
  }

  return (
    <Box>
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
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ wordBreak: "break-all" }}>
            {purchaseOrder.number}
          </Typography>
          <Typography color="text.secondary">
            {purchaseOrder.supplierName} · {formatDate(purchaseOrder.date)} ·
            dibuat oleh {purchaseOrder.createdBy.name}
          </Typography>
        </Box>
        <PurchaseOrderStatusChip purchaseOrder={purchaseOrder} />
      </Box>

      {purchaseOrder.voidedAt && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Dibatalkan {formatDate(purchaseOrder.voidedAt)}:{" "}
          {purchaseOrder.voidReason}
        </Alert>
      )}

      {/* item jadi baris: nama di atas, qty × harga di bawah, subtotal kanan */}
      <Paper sx={{ p: 2, mt: 3 }}>
        {purchaseOrder.items.map((item, index) => (
          <Box key={item.id}>
            {index > 0 && <Divider sx={{ my: 1.5 }} />}
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography>{item.productName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.qty} × {formatRupiah(item.price)}
                </Typography>
              </Box>
              <Typography sx={{ whiteSpace: "nowrap" }}>
                {formatRupiah(item.subtotal)}
              </Typography>
            </Box>
          </Box>
        ))}

        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6">Total</Typography>
          <Typography variant="h6">
            {formatRupiah(purchaseOrder.total)}
          </Typography>
        </Box>
      </Paper>

      {!purchaseOrder.voidedAt && (
        <Button
          variant="outlined"
          color="error"
          startIcon={<BlockOutlined />}
          onClick={() => setVoidOpen(true)}
          sx={{ mt: 3, width: { xs: "100%", sm: "auto" } }}
        >
          Batalkan PO
        </Button>
      )}

      <VoidPurchaseOrderDialog
        open={voidOpen}
        purchaseOrder={purchaseOrder}
        onClose={() => setVoidOpen(false)}
        onVoided={() => {
          setVoidOpen(false);
          setNotice(`${purchaseOrder.number} dibatalkan`);
        }}
      />

      <Snackbar
        open={notice !== null}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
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
