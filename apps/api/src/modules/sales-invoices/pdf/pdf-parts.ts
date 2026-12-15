import type {
  Content,
  ContentTable,
  CustomTableLayout,
} from "pdfmake/interfaces.js";

export type CompanyForPdf = {
  name: string;
  address: string;
  phone: string;
  email: string | null;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};

export type InvoiceForPdf = {
  number: string | null;
  date: Date;
  dueDate: Date;
  customerName: string;
  shippingAddress: string | null;
  customer: { address: string } | null;
  paidAt: Date | null;
  voidedAt: Date | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  items: {
    sku: string;
    productName: string;
    qty: number;
    price: number;
    subtotal: number;
  }[];
};

export const GRAY_FILL = "#D9D9D9";
export const MUTED = "#666666";

export function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function longDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(value);
}

// "INV/20261214/161014" + "Customer A" → "INV-20261214-161014 Customer A.pdf"
export function pdfFileName(number: string, customerName: string) {
  return `${number.replaceAll("/", "-")} ${customerName}.pdf`;
}

// alamat kirim kalau ada
export function customerAddress(invoice: InvoiceForPdf) {
  return invoice.shippingAddress ?? invoice.customer?.address ?? "";
}

// kop: nama, alamat, kontak, garis
export function companyHeader(company: CompanyForPdf): Content {
  const contact = [`Telepon: ${company.phone}`];
  if (company.email) contact.push(`Email: ${company.email}`);

  return [
    { text: company.name, fontSize: 16, bold: true },
    { text: company.address, fontSize: 8, color: MUTED, margin: [0, 4, 0, 0] },
    {
      text: contact.join(" | "),
      fontSize: 8,
      color: MUTED,
      margin: [0, 3, 0, 0],
    },
    {
      canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.8 }],
      margin: [0, 8, 0, 0],
    },
  ];
}

// judul + nomor di kiri, tanggal dkk di kanan
export function titleBand(
  title: string,
  number: string,
  rightLines: Content[],
): ContentTable {
  return {
    margin: [0, 18, 0, 0],
    table: {
      widths: ["*"],
      body: [
        [
          {
            fillColor: GRAY_FILL,
            margin: [6, 6, 6, 6],
            columns: [
              {
                width: "*",
                stack: [
                  { text: title, fontSize: 13, bold: true },
                  { text: number, fontSize: 9, margin: [0, 8, 0, 0] },
                ],
              },
              {
                width: "auto",
                alignment: "right",
                fontSize: 9,
                stack: rightLines,
              },
            ],
          },
        ],
      ],
    },
    layout: "noBorders",
  };
}

export const ROW_LINES: CustomTableLayout = {
  hLineWidth: (i) => (i === 0 ? 0 : 0.6),
  vLineWidth: () => 0,
  hLineColor: () => "#000000",
  fillColor: (row) => (row === 0 ? GRAY_FILL : null),
  paddingTop: () => 6,
  paddingBottom: () => 6,
  paddingLeft: () => 6,
  paddingRight: () => 6,
};

export function signatures(boxes: { title: string; name: string }[]): Content {
  return {
    columns: boxes.map((box) => ({
      width: "*",
      alignment: "center",
      fontSize: 9,
      stack: [
        { text: box.title },
        { text: `( ${box.name} )`, margin: [0, 50, 0, 0] },
      ],
    })),
  };
}
