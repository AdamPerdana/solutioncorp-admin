import { Module } from "@nestjs/common";
import { SalesInvoicesModule } from "../sales-invoices/sales-invoices.module.js";
import { MarketplaceController } from "./marketplace.controller.js";
import { MarketplaceService } from "./marketplace.service.js";

@Module({
  imports: [SalesInvoicesModule],
  controllers: [MarketplaceController],
  providers: [MarketplaceService],
})
export class MarketplaceModule {}
