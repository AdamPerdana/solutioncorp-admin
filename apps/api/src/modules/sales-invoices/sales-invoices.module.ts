import { Module } from "@nestjs/common";
import { CompanyProfileModule } from "../company-profile/company-profile.module.js";
import { SalesInvoicePdfService } from "./sales-invoice-pdf.service.js";
import { SalesInvoicesController } from "./sales-invoices.controller.js";
import { SalesInvoicesService } from "./sales-invoices.service.js";

@Module({
  imports: [CompanyProfileModule],
  providers: [SalesInvoicesService, SalesInvoicePdfService],
  controllers: [SalesInvoicesController],
})
export class SalesInvoicesModule {}
