//ga valid → null
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const number = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return /^62\d{8,13}$/.test(number) ? number : null;
}

// link wa.me dengan pesan
export function whatsAppLink(phone: string, message: string) {
  const number = toWhatsAppNumber(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
