import { Box, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useState } from "react";
import { todayInJakarta } from "../../lib/dates";
import { presetPeriod, type Preset } from "./periods";
import type { Period } from "./types";

type Props = {
  value: Period;
  onChange: (period: Period) => void;
};

export default function PeriodFilter({ value, onChange }: Props) {
  const [preset, setPreset] = useState<Preset>("month");
  const today = todayInJakarta();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: 1.5,
        alignItems: { md: "center" },
      }}
    >
      <ToggleButtonGroup
        exclusive
        size="small"
        value={preset}
        onChange={(_, next: Preset | null) => {
          if (!next) return;
          setPreset(next);
          if (next !== "custom") onChange(presetPeriod(next));
        }}
        sx={{ "& .MuiToggleButton-root": { flex: { xs: 1, md: "none" } } }}
      >
        <ToggleButton value="month">Bulan ini</ToggleButton>
        <ToggleButton value="lastMonth">Bulan lalu</ToggleButton>
        <ToggleButton value="year">Tahun ini</ToggleButton>
        <ToggleButton value="custom">Pilih tanggal</ToggleButton>
      </ToggleButtonGroup>

      {preset === "custom" && (
        <Box sx={{ display: "flex", gap: 1 }}>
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
