import { Controller, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { QueryStockMovementDto } from "./dto/query-stock-movement.dto.js";
import { StockCardResponseDto } from "./dto/stock-card-response.dto.js";
import { StockMovementsService } from "./stock-movements.service.js";

@Controller("products/:productId/stock-movements")
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Get()
  @ApiOkResponse({ type: StockCardResponseDto })
  @ApiBadRequestResponse({ description: "id atau query tidak valid" })
  @ApiNotFoundResponse({ description: "Produk tidak ditemukan" })
  findByProduct(
    @Param("productId", ParseIntPipe) productId: number,
    @Query() query: QueryStockMovementDto,
  ): Promise<StockCardResponseDto> {
    return this.stockMovementsService.findByProduct(productId, query);
  }
}
