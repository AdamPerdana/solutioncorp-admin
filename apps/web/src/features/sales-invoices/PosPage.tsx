import { Alert, Box, Button, Paper, Typography } from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useNavigate } from "react-router";
import CustomerFormDialog from "../../components/CustomerFormDialog";
import { salesInvoiceDetailPath } from "../../config/routes";
import { todayInJakarta } from "../../lib/dates";
import PosCart from "./PosCart";
import PosCustomerSelect from "./PosCustomerSelect";
import PosInvoicePanel from "./PosInvoicePanel";
import {
  buildInput,
  defaultPayment,
  isRowValid,
  type PosFormState,
} from "./posForm";
import {
  useCreateSalesInvoice,
  useCustomerOptions,
  useCustomerPrices,
  useProductOptions,
  useSupplierOptions,
} from "./queries";
import type { CustomerOption } from "./types";

function initialForm(): PosFormState {
  return {
    customer: null,
    date: todayInJakarta(),
    fulfillment: "WAREHOUSE",
    supplierId: null,
    paymentOption: "PAID",
    termDays: "",
    shippingAddress: "",
    shippingCost: "",
    rows: [],
  };
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return "Gagal menyimpan penjualan, coba lagi.";
}

// alasan pertama kenapa belum bisa simpan, null = siap
function getBlocker(form: PosFormState) {
  const termDays = Number(form.termDays);

  if (!form.customer) return "Pilih customer";
  if (!form.date) return "Isi tanggal nota";
  if (form.fulfillment === "DROPSHIP" && form.supplierId === null)
    return "Pilih supplier dropship";
  if (
    form.paymentOption === "TERM" &&
    !(Number.isInteger(termDays) && termDays >= 1 && termDays <= 30)
  )
    return "Isi lama tempo 1–30 hari";
  if (form.rows.length === 0) return "Tambah minimal 1 produk";
  if (!form.rows.every(isRowValid)) return "Cek qty dan harga";
  if (
    form.fulfillment === "WAREHOUSE" &&
    form.rows.some((row) => Number(row.qty) > row.product.stock)
  )
    return "Stok ada yang kurang";
  return null;
}

export default function PosPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<PosFormState>(initialForm);
  const [addingCustomer, setAddingCustomer] = useState(false);

  const customers = useCustomerOptions();
  const suppliers = useSupplierOptions();
  const products = useProductOptions();
  const prices = useCustomerPrices(form.customer?.id ?? null);
  const mutation = useCreateSalesInvoice();

  const blocker = getBlocker(form);

  function update(patch: Partial<PosFormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  // harga beda per customer → keranjang dikosongkan, pembayaran ikut kebiasaan customer
  function handleCustomerChange(customer: CustomerOption | null) {
    setForm((prev) => ({
      ...prev,
      customer,
      ...(customer ? defaultPayment(customer) : {}),
      rows: [],
    }));
  }

  function handleSubmit() {
    if (blocker) return;

    mutation.mutate(buildInput(form), {
      onSuccess: (saved) => {
        navigate(salesInvoiceDetailPath(saved.id), {
          replace: true,
          state: { justCreated: true },
        });
      },
    });
  }

  if (customers.isLoading || suppliers.isLoading || products.isLoading) {
    return <Typography>Memuat data...</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4">POS</Typography>

      <Paper sx={{ p: 2, mt: 3 }}>
        <PosCustomerSelect
          customers={customers.data ?? []}
          value={form.customer}
          onChange={handleCustomerChange}
          onAddNew={() => setAddingCustomer(true)}
        />
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "360px minmax(0, 1fr)" },
          gap: 2,
          mt: 2,
          alignItems: "start",
        }}
      >
        <Paper sx={{ p: 2 }}>
          <PosInvoicePanel
            value={form}
            suppliers={suppliers.data ?? []}
            onChange={update}
          />
        </Paper>

        <Paper sx={{ p: 2 }}>
          <PosCart
            rows={form.rows}
            products={products.data ?? []}
            prices={prices.data ?? []}
            fulfillment={form.fulfillment}
            shippingCost={Number(form.shippingCost) || 0}
            ready={form.customer !== null && prices.isSuccess}
            onChange={(rows) => update({ rows })}
          />
        </Paper>
      </Box>

      {mutation.isError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getErrorMessage(mutation.error)}
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 2,
          mt: 3,
        }}
      >
        {blocker && (
          <Typography variant="body2" color="text.secondary">
            {blocker}
          </Typography>
        )}
        <Button
          variant="contained"
          size="large"
          onClick={handleSubmit}
          disabled={blocker !== null || mutation.isPending}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </Box>

      {/* customer baru langsung terpilih, ga usah pindah halaman */}
      {addingCustomer && (
        <CustomerFormDialog
          open
          customer={null}
          onClose={() => setAddingCustomer(false)}
          onSaved={(saved) => {
            setAddingCustomer(false);
            handleCustomerChange(saved);
          }}
        />
      )}
    </Box>
  );
}
