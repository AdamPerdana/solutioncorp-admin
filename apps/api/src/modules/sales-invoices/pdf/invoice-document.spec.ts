import { buildInvoiceDocument } from "./invoice-document.js";

describe("buildInvoiceDocument", () => {
  const company = {
    name: "PT Contoh Indonesia",
    address: "Jl. Contoh No. 1, Jakarta",
    phone: "0800000000",
    email: null,
    bankName: "BCA",
    bankAccount: "1234567890",
    bankHolder: "PT Contoh Indonesia",
  };
  const invoice = {
    number: "INV/20261214/161014",
    date: new Date("2026-12-14"),
    dueDate: new Date("2026-12-28"),
    customerName: "Customer A",
    shippingAddress: null,
    customer: { address: "JAKARTA" },
    paidAt: null,
    voidedAt: null,
    subtotal: 105000,
    shippingCost: 0,
    total: 105000,
    items: [],
  };

  // footer cuma muncul di halaman terakhir → halaman 1 dari 1
  const render = (data: typeof invoice | object) => {
    const doc = buildInvoiceDocument({ ...invoice, ...data }, company);
    const footer =
      typeof doc.footer === "function"
        ? doc.footer(1, 1, { width: 595, height: 842, orientation: "portrait" })
        : null;
    return JSON.stringify([doc.content, footer]);
  };

  it("belum dibayar: jatuh tempo + rekening transfer", () => {
    const text = render({});

    expect(text).toContain("Jatuh Tempo: 28 Desember 2026");
    expect(text).toContain("BCA 1234567890");
    expect(text).not.toContain("Status:");
  });

  it("lunas: status LUNAS ganti jatuh tempo, rekening tetap tampil", () => {
    const text = render({ paidAt: new Date("2026-12-15T03:00:00Z") });

    expect(text).toContain("Status: LUNAS (15 Desember 2026)");
    expect(text).not.toContain("Jatuh Tempo");
    expect(text).toContain("BCA 1234567890");
  });

  it("dibatalkan: status DIBATALKAN", () => {
    const text = render({ voidedAt: new Date("2026-12-15") });

    expect(text).toContain("Status: DIBATALKAN");
  });

  it("alamat kirim dipakai kalau ada, kalau ga ada kota customer", () => {
    expect(render({})).toContain("JAKARTA");
    expect(render({ shippingAddress: "Jl. Pelanggan 5" })).toContain(
      "Jl. Pelanggan 5",
    );
  });

  it("judul & baris kedua bisa diganti, baris kedua boleh kosong", () => {
    const doc = buildInvoiceDocument(invoice, company, {
      title: "PROFORMA INVOICE",
      secondLine: null,
    });
    const text = JSON.stringify(doc.content);

    expect(text).toContain("PROFORMA INVOICE");
    expect(text).not.toContain("Jatuh Tempo");
  });

  it("barang tanpa SKU ditulis namanya saja", () => {
    const item = { productName: "Rak besi", qty: 1, price: 10, subtotal: 10 };
    const text = render({
      items: [
        { ...item, sku: "" },
        { ...item, sku: "PRD-001", productName: "Produk 1" },
      ],
    });

    expect(text).toContain('"Rak besi"');
    expect(text).toContain("[PRD-001] Produk 1");
  });
});
