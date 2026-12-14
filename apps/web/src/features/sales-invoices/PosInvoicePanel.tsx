import {
  Autocomplete,
  Box,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { formatDate } from "../../lib/format";
import { addDays, type PosFormState } from "./posForm";
import type { SupplierOption } from "./types";

type PanelFields = Pick<
  PosFormState,
  | "date"
  | "fulfillment"
  | "supplierId"
  | "paymentOption"
  | "termDays"
  | "shippingAddress"
  | "shippingCost"
>;

type Props = {
  value: PanelFields;
  suppliers: SupplierOption[];
  onChange: (patch: Partial<PanelFields>) => void;
};

const FULFILLMENT_HINT = {
  WAREHOUSE: "Stok gudang dipotong sekarang",
  SCHEDULED: "Nomor nota & potong stok saat barang dikirim",
  DROPSHIP: "Supplier kirim langsung, PO otomatis masuk hutang",
};

export default function PosInvoicePanel({ value, suppliers, onChange }: Props) {
  const supplier = suppliers.find((s) => s.id === value.supplierId) ?? null;
  const termDays = Number(value.termDays);
  const termValid =
    Number.isInteger(termDays) && termDays >= 1 && termDays <= 30;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <TextField
        label="Tanggal nota"
        type="date"
        required
        value={value.date}
        onChange={(e) => onChange({ date: e.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Pengiriman
        </Typography>
        <ToggleButtonGroup
          value={value.fulfillment}
          exclusive
          fullWidth
          size="small"
          onChange={(_, fulfillment) => {
            if (fulfillment) onChange({ fulfillment });
          }}
        >
          <ToggleButton value="WAREHOUSE">Dari gudang</ToggleButton>
          <ToggleButton value="SCHEDULED">Kirim nanti</ToggleButton>
          <ToggleButton value="DROPSHIP">Dropship</ToggleButton>
        </ToggleButtonGroup>
        <Typography variant="caption" color="text.secondary">
          {FULFILLMENT_HINT[value.fulfillment]}
        </Typography>
      </Box>

      {value.fulfillment === "DROPSHIP" && (
        <Autocomplete
          options={suppliers}
          value={supplier}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, selected) =>
            onChange({ supplierId: selected?.id ?? null })
          }
          renderInput={(params) => (
            <TextField {...params} label="Supplier" required />
          )}
        />
      )}

      <TextField
        label="Alamat kirim"
        placeholder="Kosongkan kalau sama seperti biasa"
        multiline
        minRows={2}
        value={value.shippingAddress}
        onChange={(e) => onChange({ shippingAddress: e.target.value })}
        slotProps={{ htmlInput: { maxLength: 255 } }}
      />

      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Pembayaran
        </Typography>
        <ToggleButtonGroup
          value={value.paymentOption}
          exclusive
          fullWidth
          size="small"
          onChange={(_, paymentOption) => {
            if (paymentOption) onChange({ paymentOption });
          }}
        >
          <ToggleButton value="PAID">Lunas</ToggleButton>
          <ToggleButton value="ON_DELIVERY">Bayar saat sampai</ToggleButton>
          <ToggleButton value="TERM">Tempo</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {value.paymentOption === "TERM" && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <TextField
            label="Lama tempo"
            type="number"
            required
            sx={{ width: 140 }}
            value={value.termDays}
            onChange={(e) => onChange({ termDays: e.target.value })}
            error={value.termDays !== "" && !termValid}
            slotProps={{
              htmlInput: { min: 1, max: 30 },
              input: {
                endAdornment: (
                  <InputAdornment position="end">hari</InputAdornment>
                ),
              },
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {value.fulfillment === "SCHEDULED"
              ? "Jatuh tempo dihitung dari tanggal kirim"
              : termValid && value.date
                ? `Jatuh tempo ${formatDate(addDays(value.date, termDays))}`
                : "Isi 1–30 hari"}
          </Typography>
        </Box>
      )}

      <TextField
        label="Ongkir"
        type="number"
        value={value.shippingCost}
        onChange={(e) => onChange({ shippingCost: e.target.value })}
        slotProps={{
          htmlInput: { min: 0 },
          input: {
            startAdornment: (
              <InputAdornment position="start">Rp</InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
}
