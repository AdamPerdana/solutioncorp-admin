import { Module } from "@nestjs/common";
import { StockAdjustmentsController } from "./stock-adjustments.controller.js";
import { StockMovementsController } from "./stock-movements.controller.js";
import { StockMovementsService } from "./stock-movements.service.js";

@Module({
  providers: [StockMovementsService],
  controllers: [StockMovementsController, StockAdjustmentsController],
})
export class StockMovementsModule {}
