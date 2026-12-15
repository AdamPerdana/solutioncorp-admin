import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Paper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useNavigate } from "react-router";
import { purchaseOrderDetailPath, ROUTES } from "../../config/routes";
import { formatRupiah } from "../../lib/format";
import { emptyRow, isRowValid, type ItemRow } from "./itemRow";
import PurchaseOrderItemsInput from "./PurchaseOrderItemsInput";
import {
  useCreatePurchaseOrder,
  useProductOptions,
  useSupplierOptions,
} from "./queries";
import type { PaymentMethod, SupplierOption } from "./types";

function todayInJakarta() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan PO, coba lagi.";
}

export default function PurchaseOrderFormPage() {
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<SupplierOption | null>(null);
  const [date, setDate] = useState(todayInJakarta);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("TEMPO");
  const [rows, setRows] = useState<ItemRow[]>(() => [emptyRow()]);

  const suppliers = useSupplierOptions();
  const products = useProductOptions();
  const mutation = useCreatePurchaseOrder();

  const total = rows
    .filter(isRowValid)
    .reduce((sum, row) => sum + Number(row.qty) * Number(row.price), 0);

  const isValid = supplier !== null && date !== "" && rows.every(isRowValid);

  function handleSubmit() {
    if (!supplier) return;

    mutation.mutate(
      {
        supplierId: supplier.id,
        date,
        paymentMethod,
        items: rows.map((row) => ({
          productId: row.product!.id,
          qty: Number(row.qty),
          price: Number(row.price),
        })),
      },
      {
        onSuccess: (saved) => {
          navigate(purchaseOrderDetailPath(saved.id), { replace: true });
        },
      },
    );
  }

  if (suppliers.isLoading || products.isLoading) {
    return <Typography>Memuat data...</Typography>;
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

      <Typography variant="h4">Buat Purchase Order</Typography>

      <Paper sx={{ p: 2, mt: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr" },
            gap: 2,
          }}
        >
          <Autocomplete
            options={suppliers.data ?? []}
            value={supplier}
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            onChange={(_, value) => setSupplier(value)}
            renderInput={(params) => (
              <TextField {...params} label="Supplier" required />
            )}
          />

          <TextField
            label="Tanggal"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {/* tombol dibagi rata selebar kolom */}
          <ToggleButtonGroup
            value={paymentMethod}
            exclusive
            size="small"
            sx={{ "& .MuiToggleButton-root": { flex: 1 } }}
            onChange={(_, value) => {
              if (value) setPaymentMethod(value);
            }}
          >
            <ToggleButton value="TEMPO">Hutang</ToggleButton>
            <ToggleButton value="TUNAI">Tunai</ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Paper>

      <Paper sx={{ p: 2, mt: 2 }}>
        <PurchaseOrderItemsInput
          rows={rows}
          products={products.data ?? []}
          onChange={setRows}
        />
      </Paper>

      {mutation.isError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getErrorMessage(mutation.error)}
        </Alert>
      )}

      {/* HP: total di atas, tombol Simpan selebar layar */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "flex-end",
          alignItems: { xs: "stretch", sm: "center" },
          gap: { xs: 1.5, sm: 3 },
          mt: 3,
        }}
      >
        <Typography variant="h6" sx={{ textAlign: "right" }}>
          Total {formatRupiah(total)}
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={handleSubmit}
          disabled={!isValid || mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan PO"}
        </Button>
      </Box>
    </Box>
  );
}
