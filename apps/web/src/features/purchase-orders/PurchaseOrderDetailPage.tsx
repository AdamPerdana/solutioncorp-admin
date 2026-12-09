import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import {
  Alert,
  Box,
  Button,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ROUTES } from "../../config/routes";
import { formatDate, formatRupiah } from "../../lib/format";
import PurchaseOrderStatusChip from "./PurchaseOrderStatusChip";
import { usePurchaseOrder } from "./queries";
import VoidPurchaseOrderDialog from "./VoidPurchaseOrderDialog";

export default function PurchaseOrderDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const id = Number(params.id);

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
        onClick={() => navigate(ROUTES.purchaseOrders)}
        sx={{ mb: 2 }}
      >
        Daftar PO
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
        <Box>
          <Typography variant="h4">{purchaseOrder.number}</Typography>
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

      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Produk</TableCell>
              <TableCell align="right">Qty</TableCell>
              <TableCell align="right">Harga beli</TableCell>
              <TableCell align="right">Subtotal</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {purchaseOrder.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.productName}</TableCell>
                <TableCell align="right">{item.qty}</TableCell>
                <TableCell align="right">{formatRupiah(item.price)}</TableCell>
                <TableCell align="right">
                  {formatRupiah(item.subtotal)}
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} align="right">
                <strong>Total</strong>
              </TableCell>
              <TableCell align="right">
                <strong>{formatRupiah(purchaseOrder.total)}</strong>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {!purchaseOrder.voidedAt && (
        <Button
          variant="outlined"
          color="error"
          startIcon={<BlockOutlined />}
          onClick={() => setVoidOpen(true)}
          sx={{ mt: 3 }}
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
