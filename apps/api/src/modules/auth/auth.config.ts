export const ACCESS_TOKEN_COOKIE = "access_token";

// prosess JWT_SECRET
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET belum diisi di file .env");
  }
  return secret;
}

// lama sesi login(default 24)
export function getSessionHours() {
  const hours = Number(process.env.SESSION_HOURS ?? 24);
  if (!Number.isFinite(hours) || hours <= 0) {
    throw new Error("SESSION_HOURS harus angka lebih dari 0");
  }
  return hours;
}

// batas percobaan login per 30 menit per IP (default 3, demo dilonggarin)
export function getLoginLimit() {
  const limit = Number(process.env.LOGIN_LIMIT ?? 3);
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("LOGIN_LIMIT harus angka bulat lebih dari 0");
  }
  return limit;
}
