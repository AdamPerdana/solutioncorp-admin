import { todayInJakarta } from "./dates";

export type Period = { from: string; to: string };

export type Preset =
  "today" | "week" | "month" | "lastMonth" | "year" | "custom";

export const PRESET_LABEL: Record<Preset, string> = {
  today: "Hari ini",
  week: "7 hari",
  month: "Bulan ini",
  lastMonth: "Bulan lalu",
  year: "Tahun ini",
  custom: "Pilih tanggal",
};

function shiftDays(ymd: string, by: number) {
  const date = new Date(`${ymd}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

export function presetPeriod(preset: Exclude<Preset, "custom">): Period {
  const today = todayInJakarta();
  const firstOfMonth = `${today.slice(0, 7)}-01`;

  if (preset === "today") return { from: today, to: today };
  if (preset === "week") return { from: shiftDays(today, -6), to: today };
  if (preset === "year")
    return { from: `${today.slice(0, 4)}-01-01`, to: today };
  if (preset === "lastMonth") {
    const to = shiftDays(firstOfMonth, -1);
    return { from: `${to.slice(0, 7)}-01`, to };
  }
  return { from: firstOfMonth, to: today };
}

// periode dari URL (?from=&to=) kalau ada, kalau ga ada pakai preset
export function periodFromParams(
  params: URLSearchParams,
  fallback: Exclude<Preset, "custom">,
): { period: Period; preset: Preset } {
  const from = params.get("from");
  const to = params.get("to");
  if (from && to) return { period: { from, to }, preset: "custom" };
  return { period: presetPeriod(fallback), preset: fallback };
}
