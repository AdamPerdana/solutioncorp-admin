import { BadRequestException, Injectable } from "@nestjs/common";
import type { Content } from "pdfmake/interfaces.js";
import { assertAmountFits } from "../../lib/money.js";
import { renderPdf } from "../../lib/pdf.js";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import { buildInvoiceDocument } from "../sales-invoices/pdf/invoice-document.js";
import { longDate, pdfFileName } from "../sales-invoices/pdf/pdf-parts.js";
import type { CreateProformaDto } from "./dto/create-proforma.dto.js";

const TITLES = { PROFORMA: "PROFORMA INVOICE", INVOICE: "INVOICE" };
const DUE_LABELS = { PROFORMA: "Berlaku s/d", INVOICE: "Jatuh Tempo" };

// generator: cuma bikin PDF, ga disimpan, ga masuk pembukuan
@Injectable()
export class ProformasService {
  constructor(private readonly companyProfileService: CompanyProfileService) {}

  async pdf(dto: CreateProformaDto) {
    const date = new Date(dto.date);
    const dueDate = dto.dueDate ? new Date(dto.dueDate) : null;

    if (dueDate && dueDate < date) {
      throw new BadRequestException(
        `${DUE_LABELS[dto.type]} tidak boleh sebelum tanggal`,
      );
    }

    // angka selalu dihitung server
    const items = dto.items.map((item) => ({
      sku: item.sku?.trim() ?? "",
      productName: item.productName.trim(),
      qty: item.qty,
      price: item.price,
      subtotal: item.qty * item.price,
    }));
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal + dto.shippingCost;
    assertAmountFits(total, "Total");

    const secondLine: Content | null = dueDate
      ? {
          text: `${DUE_LABELS[dto.type]}: ${longDate(dueDate)}`,
          bold: true,
          margin: [0, 8, 0, 0],
        }
      : null;

    const company = await this.companyProfileService.getOrFail();
    const doc = buildInvoiceDocument(
      {
        number: dto.number,
        date,
        dueDate: dueDate ?? date,
        customerName: dto.customerName,
        shippingAddress: dto.address?.trim() || null,
        customer: null,
        paidAt: null,
        voidedAt: null,
        subtotal,
        shippingCost: dto.shippingCost,
        total,
        items,
      },
      company,
      { title: TITLES[dto.type], secondLine },
    );

    return {
      buffer: await renderPdf(doc),
      fileName: pdfFileName(dto.number, dto.customerName),
    };
  }
}
