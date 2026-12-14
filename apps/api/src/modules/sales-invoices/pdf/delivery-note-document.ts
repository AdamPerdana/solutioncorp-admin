import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces.js";
import {
  companyHeader,
  customerAddress,
  longDate,
  ROW_LINES,
  signatures,
  titleBand,
  type CompanyForPdf,
  type InvoiceForPdf,
} from "./pdf-parts.js";

// surat jalan: tanpa harga, buat kurir & penerima
export function buildDeliveryNoteDocument(
  invoice: InvoiceForPdf,
  company: CompanyForPdf,
): TDocumentDefinitions {
  const address = customerAddress(invoice);

  return {
    info: { title: `SJ-${invoice.number}` },
    pageMargins: [40, 40, 40, 140],
    footer: (currentPage, pageCount) =>
      currentPage === pageCount
        ? {
            margin: [40, 0, 40, 0],
            stack: [
              signatures([
                { title: "Diterima Oleh,", name: "...................." },
                { title: "Sopir/Kurir,", name: "...................." },
                { title: "Hormat Kami,", name: "Admin Gudang" },
              ]),
            ],
          }
        : undefined,
    content: [
      companyHeader(company),
      titleBand("SURAT JALAN", `Nomor Ref: SJ-${invoice.number}`, [
        { text: `Tanggal: ${longDate(invoice.date)}` },
        invoice.voidedAt
          ? {
              text: "Status: DIBATALKAN",
              bold: true,
              color: "#C62828",
              margin: [0, 8, 0, 0],
            }
          : "",
      ]),

      { text: "Dikirim Kepada:", fontSize: 9, margin: [0, 18, 0, 0] },
      {
        text: invoice.customerName,
        bold: true,
        fontSize: 9,
        margin: [0, 6, 0, 0],
      },
      address
        ? { text: `Alamat: ${address}`, fontSize: 9, margin: [0, 3, 0, 0] }
        : "",

      {
        margin: [0, 18, 0, 0],
        fontSize: 9,
        table: {
          headerRows: 1,
          widths: [40, "*", 70],
          body: [
            [
              { text: "No", bold: true, alignment: "center" },
              { text: "Nama Barang", bold: true },
              { text: "Qty", bold: true, alignment: "right" },
            ],
            ...invoice.items.map((item, index): TableCell[] => [
              { text: String(index + 1), alignment: "center" },
              { text: item.productName },
              { text: `${item.qty} Pcs`, alignment: "right" },
            ]),
          ],
        },
        layout: ROW_LINES,
      },
    ],
  };
}
