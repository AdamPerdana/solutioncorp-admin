import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import { Box, TextField } from "@mui/material";
import { useState } from "react";
import { todayInJakarta } from "../lib/dates";
import {
  presetPeriod,
  PRESET_LABEL,
  type Period,
  type Preset,
} from "../lib/periods";
import FilterSelect from "./FilterSelect";

type Props = {
  value: Period;
  onChange: (period: Period) => void;
  presets?: Preset[];
  initialPreset?: Preset;
};

const DEFAULT_PRESETS: Preset[] = ["month", "lastMonth", "year", "custom"];

// dipakai Dashboard, Laba Rugi, dan Laporan Penjualan
export default function PeriodFilter({
  value,
  onChange,
  presets = DEFAULT_PRESETS,
  initialPreset = "month",
}: Props) {
  const [preset, setPreset] = useState<Preset>(initialPreset);
  const today = todayInJakarta();

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
      <FilterSelect
        icon={<CalendarMonthOutlined />}
        value={preset}
        options={presets.map((key) => ({
          value: key,
          label: PRESET_LABEL[key],
        }))}
        onChange={(next) => {
          setPreset(next);
          if (next !== "custom") onChange(presetPeriod(next));
        }}
      />

      {preset === "custom" && (
        <Box
          sx={{ display: "flex", gap: 1, width: { xs: "100%", sm: "auto" } }}
        >
          <TextField
            size="small"
            type="date"
            label="Dari"
            value={value.from}
            onChange={(e) =>
              e.target.value && onChange({ ...value, from: e.target.value })
            }
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: value.to },
            }}
            sx={{ flex: 1 }}
          />
          <TextField
            size="small"
            type="date"
            label="Sampai"
            value={value.to}
            onChange={(e) =>
              e.target.value && onChange({ ...value, to: e.target.value })
            }
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: value.from, max: today },
            }}
            sx={{ flex: 1 }}
          />
        </Box>
      )}
    </Box>
  );
}
