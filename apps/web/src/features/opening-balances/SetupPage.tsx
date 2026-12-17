import ArrowForwardOutlined from "@mui/icons-material/ArrowForwardOutlined";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  InputAdornment,
  Link,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import {
  purchaseOrderDetailPath,
  ROUTES,
  salesInvoiceDetailPath,
  type BackTo,
} from "../../config/routes";
import { todayInJakarta } from "../../lib/dates";
import { getErrorMessage } from "../../lib/errors";
import { formatDate, formatRupiah } from "../../lib/format";
import {
  useCreateOpeningPayable,
  useCreateOpeningReceivable,
  useOpeningBalances,
  useOpeningCustomers,
  useOpeningSuppliers,
} from "./queries";
import type { Option } from "./types";

type TabValue = "stock" | "receivables" | "payables";

const BACK_TO: BackTo = { path: ROUTES.initialSetup, label: "Setup Awal" };

function statusChip(paidAt: string | null, voidedAt: string | null) {
  if (voidedAt) return <Chip label="Batal" size="small" color="error" />;
  if (paidAt) return <Chip label="Lunas" size="small" color="success" />;
  return null;
}

// form piutang & hutang mirip, bedanya customer/supplier + jatuh tempo
function OpeningForm({
  kind,
  options,
  onSaved,
}: {
  kind: "receivable" | "payable";
  options: Option[];
  onSaved: (message: string) => void;
}) {
  const today = todayInJakarta();
  const [party, setParty] = useState<Option | null>(null);
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [amount, setAmount] = useState("");
  const receivable = useCreateOpeningReceivable();
  const payable = useCreateOpeningPayable();
  const mutation = kind === "receivable" ? receivable : payable;

  const value = Number(amount);
  const canSubmit =
    party !== null &&
    number.trim() !== "" &&
    date !== "" &&
    date <= today &&
    (kind === "payable" || (dueDate !== "" && dueDate >= date)) &&
    Number.isInteger(value) &&
    value >= 1;

  function reset() {
    setNumber("");
    setAmount("");
    setDueDate("");
  }

  function submit() {
    if (!party) return;
    const done = {
      onSuccess: () => {
        onSaved(`${number.trim()} · ${party.name} tersimpan`);
        reset();
      },
    };
    if (kind === "receivable") {
      receivable.mutate(
        {
          customerId: party.id,
          number: number.trim(),
          date,
          dueDate,
          amount: value,
        },
        done,
      );
    } else {
      payable.mutate(
        { supplierId: party.id, number: number.trim(), date, amount: value },
        done,
      );
    }
  }

  return (
    <Paper sx={{ p: 2 }}>
      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getErrorMessage(mutation.error, "Gagal menyimpan, coba lagi.")}
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md:
              kind === "receivable"
                ? "minmax(0, 1.3fr) 1fr 1fr 1fr 1fr"
                : "minmax(0, 1.3fr) 1fr 1fr 1fr",
          },
          gap: 1.5,
        }}
      >
        <Autocomplete
          options={options}
          value={party}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, next) => setParty(next)}
          renderInput={(params) => (
            <TextField
              {...params}
              label={kind === "receivable" ? "Customer" : "Supplier"}
              required
            />
          )}
        />
        <TextField
          label="No. nota lama"
          required
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 30 } }}
        />
        <TextField
          label="Tanggal nota"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { max: today },
          }}
        />
        {kind === "receivable" && (
          <TextField
            label="Jatuh tempo"
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: date },
            }}
          />
        )}
        <TextField
          label="Sisa tagihan"
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          slotProps={{
            htmlInput: { min: 1 },
            input: {
              startAdornment: (
                <InputAdornment position="start">Rp</InputAdornment>
              ),
            },
          }}
        />
      </Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
        <Button
          variant="contained"
          onClick={submit}
          disabled={!canSubmit || mutation.isPending}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          {mutation.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </Box>
    </Paper>
  );
}

function SavedList({
  rows,
}: {
  rows: {
    id: number;
    href: string;
    number: string;
    name: string;
    detail: string;
    total: number;
    chip: ReactNode;
  }[];
}) {
  if (rows.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ mt: 2 }}>
        Belum ada.
      </Typography>
    );
  }

  return (
    <Paper sx={{ mt: 2 }}>
      {rows.map((row) => (
        <Box
          key={row.id}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 2,
            py: 1.25,
            borderBottom: 1,
            borderColor: "divider",
            "&:last-of-type": { borderBottom: 0 },
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography noWrap>
              <Link
                component={RouterLink}
                to={row.href}
                state={{ backTo: BACK_TO }}
              >
                {row.number}
              </Link>{" "}
              · {row.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.detail}
            </Typography>
          </Box>
          {row.chip}
          <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
            {formatRupiah(row.total)}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}

export default function SetupPage() {
  const [tab, setTab] = useState<TabValue>("receivables");
  const [notice, setNotice] = useState<string | null>(null);
  const balances = useOpeningBalances();
  const customers = useOpeningCustomers();
  const suppliers = useOpeningSuppliers();

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <Typography variant="h4">Setup Awal</Typography>
      <Typography color="text.secondary">
        Dipakai sekali waktu pindah dari sistem lama.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, next: TabValue) => setTab(next)}
        variant="scrollable"
        sx={{ mt: 2, mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="stock" label="Stok awal" />
        <Tab value="receivables" label="Piutang awal" />
        <Tab value="payables" label="Hutang awal" />
      </Tabs>

      {tab === "stock" && (
        <Paper sx={{ p: 2 }}>
          <Typography>
            Stok awal diisi lewat Stock Opname: masukkan stok fisik semua produk
            sekaligus.
          </Typography>
          <Button
            component={RouterLink}
            to={ROUTES.stockOpname}
            variant="contained"
            endIcon={<ArrowForwardOutlined />}
            sx={{ mt: 2 }}
          >
            Buka Stock Opname
          </Button>
        </Paper>
      )}

      {tab === "receivables" && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Nota customer yang belum dibayar di sistem lama, satu per nota.
            Masuk ke Piutang, tapi tidak dihitung sebagai penjualan.
          </Typography>
          <OpeningForm
            kind="receivable"
            options={customers.data ?? []}
            onSaved={setNotice}
          />
          <SavedList
            rows={(balances.data?.receivables ?? []).map((row) => ({
              id: row.id,
              href: salesInvoiceDetailPath(row.id),
              number: row.number,
              name: row.customerName,
              detail: `Nota ${formatDate(row.date)} · jatuh tempo ${formatDate(row.dueDate)}`,
              total: row.total,
              chip: statusChip(row.paidAt, row.voidedAt),
            }))}
          />
        </>
      )}

      {tab === "payables" && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Nota supplier yang belum kamu bayar di sistem lama. Masuk ke Hutang.
          </Typography>
          <OpeningForm
            kind="payable"
            options={suppliers.data ?? []}
            onSaved={setNotice}
          />
          <SavedList
            rows={(balances.data?.payables ?? []).map((row) => ({
              id: row.id,
              href: purchaseOrderDetailPath(row.id),
              number: row.number,
              name: row.supplierName,
              detail: `Nota ${formatDate(row.date)}`,
              total: row.total,
              chip: statusChip(row.paidAt, row.voidedAt),
            }))}
          />
        </>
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
    </Box>
  );
}
