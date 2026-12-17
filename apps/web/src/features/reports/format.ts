// laba / pendapatan dalam persen, 1 desimal
export function percent(part: number, whole: number) {
  if (whole === 0) return "–";
  return `${((part / whole) * 100).toFixed(1).replace(".", ",")}%`;
}
