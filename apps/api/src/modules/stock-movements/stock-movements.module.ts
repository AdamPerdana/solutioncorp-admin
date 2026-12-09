import { Module } from "@nestjs/common";
import { StockMovementsService } from "./stock-movements.service.js";
import { StockMovementsController } from "./stock-movements.controller.js";

@Module({
  providers: [StockMovementsService],
  controllers: [StockMovementsController],
})
export class StockMovementsModule {}
