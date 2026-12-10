import { Body, Controller, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
} from "@nestjs/swagger";
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import type { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import { CreateStockAdjustmentDto } from "./dto/create-stock-adjustment.dto.js";
import { StockAdjustmentResultDto } from "./dto/stock-adjustment-result.dto.js";
import { StockMovementsService } from "./stock-movements.service.js";

@Controller("stock-adjustments")
export class StockAdjustmentsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  // stock opname, admin yang login dicatat di setiap mutasi
  @Post()
  @ApiCreatedResponse({ type: StockAdjustmentResultDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  @ApiNotFoundResponse({ description: "Produk tidak ditemukan" })
  adjust(
    @Body() dto: CreateStockAdjustmentDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<StockAdjustmentResultDto> {
    return this.stockMovementsService.adjust(dto, admin.id);
  }
}
