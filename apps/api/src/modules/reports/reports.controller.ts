import { Controller, Get, Query } from "@nestjs/common";
import { ApiBadRequestResponse, ApiOkResponse } from "@nestjs/swagger";
import {
  AgingReportDto,
  InventoryValueDto,
  PeriodQueryDto,
  ProfitLossDto,
  SalesReportDto,
  SalesReportQueryDto,
} from "./dto/reports.dto.js";
import { ReportsService } from "./reports.service.js";

@Controller("reports")
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get("profit-loss")
  @ApiOkResponse({ type: ProfitLossDto })
  @ApiBadRequestResponse({ description: "Periode tidak valid" })
  profitLoss(@Query() query: PeriodQueryDto): Promise<ProfitLossDto> {
    return this.reportsService.profitLoss(query);
  }

  @Get("sales")
  @ApiOkResponse({ type: SalesReportDto })
  @ApiBadRequestResponse({ description: "Periode tidak valid" })
  sales(@Query() query: SalesReportQueryDto): Promise<SalesReportDto> {
    return this.reportsService.sales(query);
  }

  @Get("aging")
  @ApiOkResponse({ type: AgingReportDto })
  aging(): Promise<AgingReportDto> {
    return this.reportsService.aging();
  }

  @Get("inventory-value")
  @ApiOkResponse({ type: InventoryValueDto })
  inventoryValue(): Promise<InventoryValueDto> {
    return this.reportsService.inventoryValue();
  }
}
