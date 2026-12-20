import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller.js";
import { RealIpThrottlerGuard } from "./lib/real-ip-throttler.guard.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { ProductsModule } from "./modules/products/products.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { CustomersModule } from "./modules/customers/customers.module.js";
import { SuppliersModule } from "./modules/suppliers/suppliers.module.js";
import { PurchaseOrdersModule } from "./modules/purchase-orders/purchase-orders.module.js";
import { StockMovementsModule } from "./modules/stock-movements/stock-movements.module.js";
import { SalesInvoicesModule } from "./modules/sales-invoices/sales-invoices.module.js";
import { CompanyProfileModule } from "./modules/company-profile/company-profile.module.js";
import { ReceivablesModule } from "./modules/receivables/receivables.module.js";
import { PayablesModule } from "./modules/payables/payables.module.js";
import { DeliveriesModule } from "./modules/deliveries/deliveries.module.js";
import { ProformasModule } from "./modules/proformas/proformas.module.js";
import { ExpensesModule } from "./modules/expenses/expenses.module.js";
import { MarketplaceModule } from "./modules/marketplace/marketplace.module.js";
import { ReportsModule } from "./modules/reports/reports.module.js";
import { AdminsModule } from "./modules/admins/admins.module.js";
import { OpeningBalancesModule } from "./modules/opening-balances/opening-balances.module.js";
import { DashboardModule } from "./modules/dashboard/dashboard.module.js";

@Module({
  imports: [
    //Limit permintaan per IP
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      errorMessage: "Terlalu banyak permintaan, coba lagi beberapa saat lagi",
    }),
    PrismaModule,
    AuthModule,
    ProductsModule,
    CustomersModule,
    SuppliersModule,
    PurchaseOrdersModule,
    StockMovementsModule,
    SalesInvoicesModule,
    CompanyProfileModule,
    ReceivablesModule,
    PayablesModule,
    DeliveriesModule,
    ProformasModule,
    ExpensesModule,
    MarketplaceModule,
    ReportsModule,
    AdminsModule,
    OpeningBalancesModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: RealIpThrottlerGuard }],
})
export class AppModule {}
