import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { ProductsModule } from "./modules/products/products.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { CustomersModule } from "./modules/customers/customers.module.js";
import { SuppliersModule } from "./modules/suppliers/suppliers.module.js";
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProductsModule,
    CustomersModule,
    SuppliersModule,
    PurchaseOrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
