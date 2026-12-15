import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { renderPdf } from "../../lib/pdf.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import { buildDeliveryNoteDocument } from "./pdf/delivery-note-document.js";
import { buildInvoiceDocument } from "./pdf/invoice-document.js";
import { pdfFileName } from "./pdf/pdf-parts.js";

@Injectable()
export class SalesInvoicePdfService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companyProfileService: CompanyProfileService,
  ) {}

  async invoice(id: number) {
    const { invoice, number, company } = await this.load(id);
    return {
      buffer: await renderPdf(buildInvoiceDocument(invoice, company)),
      fileName: pdfFileName(number, invoice.customerName),
    };
  }

  async deliveryNote(id: number) {
    const { invoice, number, company } = await this.load(id);
    return {
      buffer: await renderPdf(buildDeliveryNoteDocument(invoice, company)),
      fileName: pdfFileName(`SJ-${number}`, invoice.customerName),
    };
  }

  // invoice + profil perusahaan; nota tanpa nomor ditolak
  private async load(id: number) {
    const invoice = await this.prisma.salesInvoice.findUnique({
      where: { id },
      include: {
        items: { orderBy: { id: "asc" } },
        customer: { select: { address: true } },
      },
    });
    if (!invoice) throw new NotFoundException("Invoice tidak ditemukan");
    if (!invoice.number) {
      throw new ConflictException(
        "Pesanan belum dikirim, nota belum punya nomor",
      );
    }

    const company = await this.companyProfileService.getOrFail();
    return { invoice, number: invoice.number, company };
  }
}
