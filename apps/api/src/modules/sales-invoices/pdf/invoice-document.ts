import type {
  Content,
  Margins,
  TableCell,
  TDocumentDefinitions,
} from "pdfmake/interfaces.js";
import {
  companyHeader,
  customerAddress,
  GRAY_FILL,
  longDate,
  MUTED,
  ROW_LINES,
  rupiah,
  titleBand,
  type CompanyForPdf,
  type InvoiceForPdf,
} from "./pdf-parts.js";

// judul + baris kedua kotak abu-abu (dipakai generator proforma juga)
export type InvoiceHeader = { title: string; secondLine: Content | null };

function secondLine(invoice: InvoiceForPdf): Content {
  const margin: Margins = [0, 8, 0, 0];
  if (invoice.voidedAt) {
    return { text: "Status: DIBATALKAN", bold: true, color: "#C62828", margin };
  }
  if (invoice.paidAt) {
    return { text: `Status: LUNAS (${longDate(invoice.paidAt)})`, margin };
  }
  return {
    text: `Jatuh Tempo: ${longDate(invoice.dueDate)}`,
    bold: true,
    margin,
  };
}

function bottomSection(company: CompanyForPdf, showBank: boolean): Content {
  return [
    {
      columns: [
        {
          width: "*",
          fontSize: 9,
          stack: !showBank
            ? []
            : [
                { text: "Pembayaran via Transfer:" },
                {
                  text: `${company.bankName} ${company.bankAccount}`,
                  bold: true,
                  margin: [0, 3, 0, 0],
                },
                { text: `a/n ${company.bankHolder}`, margin: [0, 2, 0, 0] },
              ],
        },
        {
          width: 200,
          alignment: "center",
          fontSize: 9,
          stack: [
            { text: "Hormat Kami," },
            { text: company.name, bold: true, margin: [0, 50, 0, 0] },
          ],
        },
      ],
    },
    {
      text: `Dokumen ini diterbitkan secara otomatis oleh sistem ${company.name} dan sah tanpa tanda tangan basah.`,
      fontSize: 7,
      italics: true,
      color: MUTED,
      alignment: "center",
      margin: [0, 18, 0, 0],
    },
    {
      text: `Terima kasih atas kepercayaan Anda kepada ${company.name}`,
      fontSize: 7,
      bold: true,
      color: MUTED,
      alignment: "center",
      margin: [0, 2, 0, 0],
    },
  ];
}

// barang ketik bebas ga punya SKU
function itemLabel(item: { sku: string; productName: string }) {
  return item.sku ? `[${item.sku}] ${item.productName}` : item.productName;
}

export function buildInvoiceDocument(
  invoice: InvoiceForPdf,
  company: CompanyForPdf,
  header: InvoiceHeader = { title: "INVOICE", secondLine: secondLine(invoice) },
): TDocumentDefinitions {
  const right = (text: string, bold = false, fontSize = 9): TableCell => ({
    text,
    bold,
    fontSize,
    alignment: "right",
  });

  return {
    info: { title: invoice.number ?? "Invoice" },
    // ruang bawah dipakai bottomSection
    pageMargins: [40, 40, 40, 170],
    footer: (currentPage, pageCount) =>
      currentPage === pageCount
        ? {
            stack: [bottomSection(company, !invoice.voidedAt)],
            margin: [40, 0, 40, 0],
          }
        : undefined,
    content: [
      companyHeader(company),
      titleBand(header.title, `Nomor: ${invoice.number}`, [
        { text: `Tanggal: ${longDate(invoice.date)}` },
        ...(header.secondLine ? [header.secondLine] : []),
      ]),

      { text: "Tagihan Kepada:", fontSize: 9, margin: [0, 18, 0, 0] },
      {
        text: invoice.customerName,
        bold: true,
        fontSize: 9,
        margin: [0, 6, 0, 0],
      },
      { text: customerAddress(invoice), fontSize: 9, margin: [0, 3, 0, 0] },

      {
        margin: [0, 18, 0, 0],
        fontSize: 9,
        table: {
          headerRows: 1,
          widths: ["*", 50, 90, 90],
          body: [
            [
              { text: "Deskripsi Produk", bold: true },
              { text: "Qty", bold: true },
              right("Harga Satuan", true),
              right("Total", true),
            ],
            ...invoice.items.map((item): TableCell[] => [
              { text: itemLabel(item) },
              { text: String(item.qty) },
              right(rupiah(item.price)),
              right(rupiah(item.subtotal)),
            ]),
          ],
        },
        layout: ROW_LINES,
      },

      {
        fontSize: 9,
        margin: [0, 4, 0, 0],
        table: {
          widths: ["*", 90],
          body: [
            [right("Subtotal Produk"), right(rupiah(invoice.subtotal))],
            [
              right("Biaya Pengiriman (Ongkir)"),
              right(rupiah(invoice.shippingCost)),
            ],
          ],
        },
        layout: {
          defaultBorder: false,
          paddingTop: () => 3,
          paddingBottom: () => 3,
          paddingRight: () => 6,
        },
      },

      {
        margin: [0, 6, 0, 0],
        table: {
          widths: ["*", 90],
          body: [
            [
              right("TOTAL TAGIHAN", true, 10),
              right(rupiah(invoice.total), true, 10),
            ],
          ],
        },
        layout: {
          hLineWidth: () => 0.6,
          vLineWidth: () => 0,
          fillColor: () => GRAY_FILL,
          paddingTop: () => 8,
          paddingBottom: () => 8,
          paddingRight: () => 6,
        },
      },
    ],
  };
}
