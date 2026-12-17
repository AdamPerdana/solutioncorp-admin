// "2026-12-17" menurut jam WIB (buat isian tanggal & hitung jatuh tempo)
export function todayInJakarta() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}
