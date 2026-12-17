import { todayInJakarta } from "../../lib/dates";
import type { Period } from "./types";

export type Preset = "month" | "lastMonth" | "year" | "custom";

function shiftMonth(ymd: string, by: number) {
  const date = new Date(`${ymd.slice(0, 7)}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return date.toISOString().slice(0, 10);
}

export function presetPeriod(preset: Exclude<Preset, "custom">): Period {
  const today = todayInJakarta();
  if (preset === "year")
    return { from: `${today.slice(0, 4)}-01-01`, to: today };
  if (preset === "lastMonth") {
    const from = shiftMonth(today, -1);
    const end = new Date(`${shiftMonth(today, 0)}T00:00:00Z`);
    end.setUTCDate(0);
    return { from, to: end.toISOString().slice(0, 10) };
  }
  return { from: `${today.slice(0, 7)}-01`, to: today };
}
