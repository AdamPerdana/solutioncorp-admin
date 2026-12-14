import { Module } from "@nestjs/common";
import { SalesInvoicesService } from "./sales-invoices.service.js";
import { SalesInvoicesController } from "./sales-invoices.controller.js";

@Module({
  providers: [SalesInvoicesService],
  controllers: [SalesInvoicesController],
})
export class SalesInvoicesModule {}
