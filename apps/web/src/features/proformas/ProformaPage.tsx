import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import PersonAddOutlined from "@mui/icons-material/PersonAddOutlined";
import SendOutlined from "@mui/icons-material/SendOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  Paper,
  Snackbar,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useState } from "react";
import CustomerFormDialog from "../../components/CustomerFormDialog";
import { getErrorMessage } from "../../lib/errors";
import { formatRupiah } from "../../lib/format";
import { canShareFiles } from "../../lib/share";
import { whatsAppLink } from "../../lib/whatsapp";
import { createProformaPdf } from "./api";
import ProformaCart from "./ProformaCart";
import {
  buildProformaInput,
  getBlocker,
  initialProformaForm,
  proformaFileName,
  TITLES,
  totals,
  type ProformaFormState,
} from "./proformaForm";
import { useCustomerOptions, useProductOptions } from "./queries";
import type { ProformaCustomerOption, ProformaType } from "./types";

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

// generator: isi form → PDF, tidak disimpan, tidak masuk pembukuan
export default function ProformaPage() {
  const [form, setForm] = useState<ProformaFormState>(initialProformaForm);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const customers = useCustomerOptions();
  const products = useProductOptions();

  const blocker = getBlocker(form);
  const { total, shippingCost } = totals(form);

  function update(patch: Partial<ProformaFormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function pickCustomer(customer: ProformaCustomerOption | null) {
    update({
      customer,
      customerName: customer?.name ?? "",
      phone: customer?.phone ?? "",
    });
  }

  // semua tombol PDF lewat sini: tombol dikunci selama PDF dibuat
  // true = berhasil
  async function withPdf(action: (blob: Blob) => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      const blob = await createProformaPdf(buildProformaInput(form));
      await action(blob);
      return true;
    } catch (err) {
      // batal dari menu Bagikan bukan error
      if (err instanceof DOMException && err.name === "AbortError") {
        return true;
      }
      setError(getErrorMessage(err, "Gagal membuat PDF, coba lagi."));
      return false;
    } finally {
      setBusy(false);
    }
  }

  function viewPdf() {
    // tab dibuka duluan biar ga diblok popup blocker, PDF menyusul
    const tab = window.open("about:blank", "_blank");
    void withPdf((blob) => {
      const url = URL.createObjectURL(blob);
      if (tab) tab.location.href = url;
      else window.location.href = url;
    }).then((ok) => {
      // gagal → tab kosong ditutup lagi
      if (!ok) tab?.close();
    });
  }

  function downloadPdf() {
    void withPdf((blob) => downloadBlob(blob, proformaFileName(form)));
  }

  // HP: menu Bagikan, laptop: buka chat + unduh PDF (sama kayak invoice)
  function sendPdf() {
    const message = `Halo ${form.customerName.trim()}, berikut ${TITLES[form.type].toLowerCase()} ${form.number.trim()} (${formatRupiah(total)}). File PDF terlampir.`;

    if (canShareFiles) {
      void withPdf(async (blob) => {
        const file = new File([blob], proformaFileName(form), {
          type: "application/pdf",
        });
        await navigator.share({ files: [file], text: message });
      });
      return;
    }

    const chatHref = whatsAppLink(form.phone, message);
    if (chatHref) window.open(chatHref, "_blank", "noopener");
    void withPdf((blob) => {
      downloadBlob(blob, proformaFileName(form));
      setNotice("PDF terunduh, lampirkan di chat WhatsApp");
    });
  }

  if (customers.isLoading || products.isLoading) {
    return <Typography>Memuat data...</Typography>;
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4">Proforma</Typography>
        </Box>
        <ToggleButtonGroup
          exclusive
          value={form.type}
          onChange={(_, type: ProformaType | null) => {
            if (type) update({ type });
          }}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          <ToggleButton value="PROFORMA" sx={{ flex: 1, px: 3 }}>
            Proforma
          </ToggleButton>
          <ToggleButton value="INVOICE" sx={{ flex: 1, px: 3 }}>
            Invoice
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Paper sx={{ p: 2, mt: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Autocomplete<ProformaCustomerOption, false, false, true>
            freeSolo
            sx={{ flex: 1, minWidth: 280 }}
            options={customers.data ?? []}
            value={form.customer}
            inputValue={form.customerName}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            isOptionEqualToValue={(a, b) =>
              typeof b !== "string" && a.id === b.id
            }
            onChange={(_, option) =>
              pickCustomer(typeof option === "string" ? null : option)
            }
            onInputChange={(_, value, reason) => {
              // ketik sendiri → bukan customer dari daftar lagi
              if (reason === "input") {
                update({ customer: null, customerName: value });
              }
            }}
            renderOption={(props, option) => {
              const { key, ...rest } = props;
              return (
                <li key={key} {...rest}>
                  <Box>
                    <Typography>{option.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.phone}
                    </Typography>
                  </Box>
                </li>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Customer (pilih atau ketik nama)"
                required
              />
            )}
          />
          {/* tombol cuma muncul kalau belum ada customer dari daftar */}
          {!form.customer && (
            <Button
              variant="outlined"
              startIcon={<PersonAddOutlined />}
              onClick={() => setAddingCustomer(true)}
              sx={{ height: 40, width: { xs: "100%", sm: "auto" } }}
            >
              Customer baru
            </Button>
          )}
        </Box>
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
        <Paper
          sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}
        >
          <TextField
            label="Nomor"
            required
            value={form.number}
            onChange={(e) => update({ number: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 30 } }}
          />
          <TextField
            label="Tanggal"
            type="date"
            required
            value={form.date}
            onChange={(e) => update({ date: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="No. WA (untuk Kirim PDF)"
            type="tel"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
          />
          <TextField
            label="Alamat kirim (opsional)"
            helperText={
              form.customer && form.address.trim() === ""
                ? `Kosong = ${form.customer.address}`
                : undefined
            }
            multiline
            minRows={2}
            value={form.address}
            onChange={(e) => update({ address: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
          <TextField
            label="Ongkir"
            type="number"
            placeholder="0"
            value={form.shippingCost}
            onChange={(e) => update({ shippingCost: e.target.value })}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: 0 },
              input: {
                startAdornment: (
                  <InputAdornment position="start">Rp</InputAdornment>
                ),
              },
            }}
          />
        </Paper>

        <Paper sx={{ p: 2 }}>
          <ProformaCart
            rows={form.rows}
            products={products.data ?? []}
            shippingCost={shippingCost}
            onChange={(rows) => update({ rows })}
          />
        </Paper>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "flex-end",
          alignItems: { sm: "center" },
          gap: 1.5,
          mt: 3,
        }}
      >
        {blocker && (
          <Typography variant="body2" color="text.secondary">
            {blocker}
          </Typography>
        )}
        <Button
          color="inherit"
          onClick={() => {
            setForm(initialProformaForm(form.type));
            setError(null);
          }}
          sx={{ color: "text.secondary", mr: { sm: "auto" } }}
        >
          Kosongkan form
        </Button>
        <Button
          variant="outlined"
          startIcon={<VisibilityOutlined />}
          onClick={viewPdf}
          disabled={blocker !== null || busy}
        >
          Lihat PDF
        </Button>
        <Button
          variant="outlined"
          startIcon={<DownloadOutlined />}
          onClick={downloadPdf}
          disabled={blocker !== null || busy}
        >
          Unduh PDF
        </Button>
        <Button
          variant="contained"
          startIcon={<SendOutlined />}
          onClick={sendPdf}
          disabled={blocker !== null || busy}
        >
          {busy ? "Membuat PDF..." : "Kirim PDF"}
        </Button>
      </Box>

      {addingCustomer && (
        <CustomerFormDialog
          open
          customer={null}
          onClose={() => setAddingCustomer(false)}
          onSaved={(saved) => {
            setAddingCustomer(false);
            pickCustomer(saved);
          }}
        />
      )}

      <Snackbar
        open={notice !== null}
        autoHideDuration={4000}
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
