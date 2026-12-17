// "Rp 1,95 jt", "Rp 850 rb" buat angka yang sempit
export function shortRupiah(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e9)
    return `${sign}Rp ${(abs / 1e9).toFixed(1).replace(".", ",")} M`;
  if (abs >= 1e6)
    return `${sign}Rp ${(abs / 1e6).toFixed(1).replace(".", ",")} jt`;
  if (abs >= 1e3) return `${sign}Rp ${Math.round(abs / 1e3)} rb`;
  return `${sign}Rp ${abs}`;
}

export function change(current: number, previous: number) {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function percent(part: number, whole: number) {
  if (whole === 0) return "–";
  return `${((part / whole) * 100).toFixed(1).replace(".", ",")}%`;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

// "2026-12-05" → "5 Des", "2026-12" → "Des"
export function pointLabel(key: string) {
  const month = MONTHS[Number(key.slice(5, 7)) - 1];
  if (key.length === 7) return month;
  return `${Number(key.slice(8, 10))} ${month}`;
}
