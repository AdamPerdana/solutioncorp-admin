import { isAxiosError } from "axios";

// pesan dari backend (string / array validasi), kalau ga ada pakai fallback
export function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return fallback;
}
