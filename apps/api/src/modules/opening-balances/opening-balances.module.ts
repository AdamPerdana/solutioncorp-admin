import { Module } from "@nestjs/common";
import { OpeningBalancesController } from "./opening-balances.controller.js";
import { OpeningBalancesService } from "./opening-balances.service.js";

@Module({
  controllers: [OpeningBalancesController],
  providers: [OpeningBalancesService],
})
export class OpeningBalancesModule {}
