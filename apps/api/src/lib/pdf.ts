import { StreamableFile } from "@nestjs/common";
import pdfmake from "pdfmake";
import type { TDocumentDefinitions } from "pdfmake/interfaces.js";

// font bawaan PDF
const HELVETICA = {
  normal: "Helvetica",
  bold: "Helvetica-Bold",
  italics: "Helvetica-Oblique",
  bolditalics: "Helvetica-BoldOblique",
};
const STANDARD_FONTS: string[] = Object.values(HELVETICA);

pdfmake.setFonts({ Helvetica: HELVETICA });

pdfmake.setUrlAccessPolicy(() => false);
pdfmake.setLocalAccessPolicy((path) => STANDARD_FONTS.includes(path));

export function renderPdf(doc: TDocumentDefinitions): Promise<Buffer> {
  return pdfmake
    .createPdf({
      pageSize: "A4",
      pageMargins: [40, 40, 40, 40],
      ...doc,
      defaultStyle: { font: "Helvetica", fontSize: 10, ...doc.defaultStyle },
    })
    .getBuffer();
}

export function pdfFile(
  buffer: Buffer,
  fileName: string,
  mode: "inline" | "attachment" = "inline",
) {
  const ascii = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "");
  return new StreamableFile(buffer, {
    type: "application/pdf",
    disposition: `${mode}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
  });
}
