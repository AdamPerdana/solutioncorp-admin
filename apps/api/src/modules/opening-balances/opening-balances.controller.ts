import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import {
  CreateOpeningPayableDto,
  CreateOpeningReceivableDto,
  OpeningBalancesDto,
} from "./dto/opening-balances.dto.js";
import { OpeningBalancesService } from "./opening-balances.service.js";

@Controller("opening-balances")
export class OpeningBalancesController {
  constructor(private readonly service: OpeningBalancesService) {}

  @Get()
  @ApiOkResponse({ type: OpeningBalancesDto })
  findAll(): Promise<OpeningBalancesDto> {
    return this.service.findAll();
  }

  @Post("receivables")
  @ApiCreatedResponse({ description: "Piutang awal tersimpan" })
  @ApiBadRequestResponse({ description: "Tanggal tidak valid" })
  @ApiConflictResponse({ description: "Nomor nota sudah ada" })
  createReceivable(
    @Body() dto: CreateOpeningReceivableDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ) {
    return this.service.createReceivable(dto, admin.id);
  }

  @Post("payables")
  @ApiCreatedResponse({ description: "Hutang awal tersimpan" })
  @ApiBadRequestResponse({ description: "Tanggal tidak valid" })
  @ApiConflictResponse({ description: "Nomor nota sudah ada" })
  createPayable(
    @Body() dto: CreateOpeningPayableDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ) {
    return this.service.createPayable(dto, admin.id);
  }
}
