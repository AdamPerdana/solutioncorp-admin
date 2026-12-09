import { formatDocumentNumber } from "./document-number.js";

describe("formatDocumentNumber", () => {
  it("pakai jam WIB, bukan UTC", () => {
    const at = new Date("2026-12-09T08:31:12Z");
    expect(formatDocumentNumber("PO", at)).toBe("PO/20261209/153112");
  });

  it("ganti tanggal kalau sudah lewat tengah malam WIB", () => {
    const at = new Date("2026-12-09T17:05:00Z");
    expect(formatDocumentNumber("PO", at)).toBe("PO/20261210/000500");
  });

  it("prefix bisa diganti untuk dokumen lain", () => {
    const at = new Date("2026-12-09T08:31:12Z");
    expect(formatDocumentNumber("INV", at)).toBe("INV/20261209/153112");
  });
});
