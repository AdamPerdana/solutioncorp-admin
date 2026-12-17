import { Controller, Get, Query } from "@nestjs/common";
import { ApiBadRequestResponse, ApiOkResponse } from "@nestjs/swagger";
import { PeriodQueryDto } from "../reports/dto/reports.dto.js";
import { DashboardService } from "./dashboard.service.js";
import { DashboardDto, DashboardTasksDto } from "./dto/dashboard.dto.js";

@Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOkResponse({ type: DashboardDto })
  @ApiBadRequestResponse({ description: "Periode tidak valid" })
  overview(@Query() query: PeriodQueryDto): Promise<DashboardDto> {
    return this.dashboardService.overview(query);
  }

  @Get("tasks")
  @ApiOkResponse({ type: DashboardTasksDto })
  tasks(): Promise<DashboardTasksDto> {
    return this.dashboardService.tasks();
  }
}
