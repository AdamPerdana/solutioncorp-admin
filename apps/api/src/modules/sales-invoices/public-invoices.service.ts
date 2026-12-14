import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CompanyProfileService } from "../company-profile/company-profile.service.js";
import { PublicInvoiceResponseDto } from "./dto/public-invoice-response.dto.js";
import { SalesInvoicePdfService } from "./sales-invoice-pdf.service.js";

@Injectable()
export class PublicInvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companyProfileService: CompanyProfileService,
    private readonly salesInvoicePdfService: SalesInvoicePdfService,
  ) {}

  async findByToken(token: string): Promise<PublicInvoiceResponseDto> {
    const invoice = await this.prisma.salesInvoice.findUnique({
      where: { publicToken: token },
      include: {
        items: { orderBy: { id: "asc" } },
        customer: { select: { address: true } },
      },
    });
    // token salah & pesanan yang belum dikirim → sama-sama "ga ada"
    if (!invoice?.number) {
      throw new NotFoundException("Invoice tidak ditemukan");
    }

    const company = await this.companyProfileService.getOrFail();

    // filter field yang ga perlu, supaya ga bocor
    return {
      number: invoice.number,
      date: invoice.date,
      dueDate: invoice.dueDate,
      paidAt: invoice.paidAt,
      voidedAt: invoice.voidedAt,
      paymentMethod: invoice.paymentMethod,
      customerName: invoice.customerName,
      customerAddress:
        invoice.shippingAddress ?? invoice.customer?.address ?? null,
      items: invoice.items.map((item) => ({
        sku: item.sku,
        productName: item.productName,
        qty: item.qty,
        price: item.price,
        subtotal: item.subtotal,
      })),
      subtotal: invoice.subtotal,
      shippingCost: invoice.shippingCost,
      total: invoice.total,
      company: {
        name: company.name,
        address: company.address,
        phone: company.phone,
        email: company.email,
        bankName: company.bankName,
        bankAccount: company.bankAccount,
        bankHolder: company.bankHolder,
      },
    };
  }

  // PDF yang sama dengan admin, dicari lewat token
  async pdf(token: string) {
    const invoice = await this.prisma.salesInvoice.findUnique({
      where: { publicToken: token },
      select: { id: true, number: true },
    });
    if (!invoice?.number) {
      throw new NotFoundException("Invoice tidak ditemukan");
    }
    return this.salesInvoicePdfService.invoice(invoice.id);
  }
}
