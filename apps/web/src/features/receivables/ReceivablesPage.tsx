import {
  Alert,
  Box,
  Paper,
  Snackbar,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useState } from "react";
import PayInvoiceDialog from "../../components/PayInvoiceDialog";
import { useCompanyProfile } from "../../lib/companyProfile";
import { formatRupiah } from "../../lib/format";
import { usePayInvoice, useReceivables } from "./queries";
import ReceivableCustomerCard from "./ReceivableCustomerCard";
import type { ReceivableInvoice, ReceivableType } from "./types";

function SummaryTile({
  label,
  value,
  note,
  danger,
}: {
  label: string;
  value: number;
  note: string;
  danger?: boolean;
}) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="h6"
        sx={{ color: danger && value > 0 ? "error.main" : "text.primary" }}
      >
        {formatRupiah(value)}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {note}
      </Typography>
    </Paper>
  );
}

export default function ReceivablesPage() {
  const [type, setType] = useState<ReceivableType>("all");
  const [paying, setPaying] = useState<ReceivableInvoice | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, isLoading, isError } = useReceivables(type);
  const profile = useCompanyProfile();
  const pay = usePayInvoice();

  function closePay() {
    setPaying(null);
    pay.reset();
  }

  let content;

  if (isLoading) {
    content = <Typography>Memuat piutang...</Typography>;
  } else if (isError || !data) {
    content = <Typography>Gagal memuat piutang</Typography>;
  } else if (data.customers.length === 0) {
    content = (
      <Typography color="text.secondary">
        {type === "all" ? "Tidak ada piutang 🎉" : "Tidak ada di kategori ini"}
      </Typography>
    );
  } else {
    content = (
      <Box sx={{ display: "grid", gap: 2 }}>
        {data.customers.map((customer) => (
          <ReceivableCustomerCard
            key={customer.customerId ?? customer.customerName}
            customer={customer}
            company={profile.data ?? null}
            onPay={setPaying}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <Typography variant="h4">Piutang</Typography>

      {data && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 2,
            mt: 3,
          }}
        >
          <SummaryTile
            label="Total piutang"
            value={data.summary.total}
            note={`${data.summary.customerCount} customer · ${data.summary.invoiceCount} invoice`}
          />
          <SummaryTile
            label="Telat"
            value={data.summary.overdueTotal}
            note={`${data.summary.overdueCount} invoice`}
            danger
          />
        </Box>
      )}

      {!profile.isLoading && !profile.data && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Isi Profil Perusahaan dulu supaya bisa menagih lewat WA.
        </Alert>
      )}

      {/* HP: 4 tombol dibagi rata selebar layar */}
      <ToggleButtonGroup
        value={type}
        exclusive
        size="small"
        sx={{
          mt: 3,
          mb: 2,
          width: { xs: "100%", sm: "auto" },
          "& .MuiToggleButton-root": { flex: { xs: 1, sm: "none" } },
        }}
        onChange={(_, value) => {
          if (value) setType(value);
        }}
      >
        <ToggleButton value="all">Semua</ToggleButton>
        <ToggleButton value="overdue">Telat</ToggleButton>
        <ToggleButton value="term">Tempo</ToggleButton>
        <ToggleButton value="cod">COD</ToggleButton>
      </ToggleButtonGroup>

      {content}

      {paying && (
        <PayInvoiceDialog
          open
          invoice={paying}
          loading={pay.isPending}
          error={pay.error}
          onClose={closePay}
          onConfirm={(date) =>
            pay.mutate(
              { id: paying.id, date },
              {
                onSuccess: () => {
                  setNotice(`${paying.number} lunas`);
                  closePay();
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
    </Box>
  );
}
