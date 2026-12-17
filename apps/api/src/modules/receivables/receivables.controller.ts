import { Controller, Get, Query } from "@nestjs/common";
import { ApiBadRequestResponse, ApiOkResponse } from "@nestjs/swagger";
import { QueryReceivablesDto } from "./dto/query-receivables.dto.js";
import { ReceivablesResponseDto } from "./dto/receivables-response.dto.js";
import { ReceivablesService } from "./receivables.service.js";

@Controller("receivables")
export class ReceivablesController {
  constructor(private readonly receivablesService: ReceivablesService) {}

  @Get()
  @ApiOkResponse({ type: ReceivablesResponseDto })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(
    @Query() query: QueryReceivablesDto,
  ): Promise<ReceivablesResponseDto> {
    return this.receivablesService.findAll(query.type);
  }
}
