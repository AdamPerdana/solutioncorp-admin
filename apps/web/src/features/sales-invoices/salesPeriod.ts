import { todayInJakarta } from "../../lib/dates";
import { addDays } from "./posForm";

export type SalesPeriod = "today" | "yesterday" | "week" | "month" | "all";

export const PERIOD_LABEL: Record<SalesPeriod, string> = {
  today: "Hari ini",
  yesterday: "Kemarin",
  week: "7 hari terakhir",
  month: "Bulan ini",
  all: "Semua tanggal",
};

// periode → rentang tanggal nota (WIB) buat query from/to
export function periodToRange(period: SalesPeriod): {
  from?: string;
  to?: string;
} {
  const today = todayInJakarta();

  switch (period) {
    case "today":
      return { from: today, to: today };
    case "yesterday": {
      const yesterday = addDays(today, -1);
      return { from: yesterday, to: yesterday };
    }
    case "week":
      return { from: addDays(today, -6), to: today };
    case "month":
      return { from: `${today.slice(0, 7)}-01`, to: today };
    case "all":
      return {};
  }
}
