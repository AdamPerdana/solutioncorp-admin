const DAY_MS = 24 * 60 * 60 * 1000;

// tanggal hari ini WIB, jam 00:00 UTC
export function todayInJakarta() {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  return new Date(today);
}

// selisih hari antara 2 tanggal @db.Date (to - from)
export function daysBetween(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}
