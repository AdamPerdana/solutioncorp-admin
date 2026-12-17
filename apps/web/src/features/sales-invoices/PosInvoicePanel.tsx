import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import ScheduleOutlined from "@mui/icons-material/ScheduleOutlined";
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
import {
  Autocomplete,
  Box,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  type SvgIconProps,
} from "@mui/material";
import type { ComponentType } from "react";
import { formatDate } from "../../lib/format";
import { addDays, type PosFormState } from "./posForm";
import type { Fulfillment, PaymentOption, SupplierOption } from "./types";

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

type Choice<T> = { value: T; label: string; icon: ComponentType<SvgIconProps> };

const FULFILLMENT_CHOICES: Choice<Fulfillment>[] = [
  { value: "WAREHOUSE", label: "Gudang", icon: WarehouseOutlined },
  { value: "SCHEDULED", label: "Kirim nanti", icon: EventOutlined },
  { value: "DROPSHIP", label: "Supplier", icon: LocalShippingOutlined },
];

const PAYMENT_CHOICES: Choice<PaymentOption>[] = [
  { value: "PAID", label: "Lunas", icon: CheckCircleOutlined },
  { value: "ON_DELIVERY", label: "COD", icon: PaymentsOutlined },
  { value: "TERM", label: "Tempo", icon: ScheduleOutlined },
];

// 3 tombol sama tinggi, ikon di atas teks
function ChoiceGroup<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
        {label}
      </Typography>
      <ToggleButtonGroup
        value={value}
        exclusive
        fullWidth
        onChange={(_, selected: T | null) => {
          if (selected) onChange(selected);
        }}
      >
        {choices.map((choice) => (
          <ToggleButton
            key={choice.value}
            value={choice.value}
            sx={{ flexDirection: "column", gap: 0.5, height: 64 }}
          >
            <choice.icon fontSize="small" />
            {choice.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}

export default function PosInvoicePanel({ value, suppliers, onChange }: Props) {
  const supplier = suppliers.find((s) => s.id === value.supplierId) ?? null;
  const termDays = Number(value.termDays);
  const termValid =
    Number.isInteger(termDays) && termDays >= 1 && termDays <= 30;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <TextField
        label={
          value.fulfillment === "SCHEDULED" ? "Rencana kirim" : "Tanggal nota"
        }
        type="date"
        required
        value={value.date}
        onChange={(e) => onChange({ date: e.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <ChoiceGroup
        label="Dikirim dari"
        choices={FULFILLMENT_CHOICES}
        value={value.fulfillment}
        onChange={(fulfillment) => onChange({ fulfillment })}
      />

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

      <ChoiceGroup
        label="Pembayaran"
        choices={PAYMENT_CHOICES}
        value={value.paymentOption}
        onChange={(paymentOption) => onChange({ paymentOption })}
      />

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
        label="Alamat kirim (opsional)"
        placeholder="Kosongkan kalau alamat biasa"
        multiline
        minRows={2}
        value={value.shippingAddress}
        onChange={(e) => onChange({ shippingAddress: e.target.value })}
        slotProps={{ htmlInput: { maxLength: 255 } }}
      />

      <TextField
        label="Ongkir"
        type="number"
        placeholder="0"
        value={value.shippingCost}
        onChange={(e) => onChange({ shippingCost: e.target.value })}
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
    </Box>
  );
}
