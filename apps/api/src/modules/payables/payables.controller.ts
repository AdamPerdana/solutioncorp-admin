import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { PayPayablesDto } from "./dto/pay-payables.dto.js";
import { PayableIdsDto } from "./dto/payable-ids.dto.js";
import {
  PayablesCountDto,
  PayablesResponseDto,
} from "./dto/payables-response.dto.js";
import { PayablesService } from "./payables.service.js";

@Controller("payables")
export class PayablesController {
  constructor(private readonly payablesService: PayablesService) {}

  @Get()
  @ApiOkResponse({ type: PayablesResponseDto })
  findAll(): Promise<PayablesResponseDto> {
    return this.payablesService.findAll();
  }

  // masuk daftar transfer
  @Post("process")
  @HttpCode(200)
  @ApiOkResponse({ type: PayablesCountDto })
  @ApiConflictResponse({
    description: "Ada PO yang sudah lunas/batal/diproses",
  })
  process(@Body() dto: PayableIdsDto): Promise<PayablesCountDto> {
    return this.payablesService.process(dto.ids);
  }

  // keluarkan dari daftar transfer
  @Post("unprocess")
  @HttpCode(200)
  @ApiOkResponse({ type: PayablesCountDto })
  @ApiConflictResponse({ description: "Ada PO yang belum diproses" })
  unprocess(@Body() dto: PayableIdsDto): Promise<PayablesCountDto> {
    return this.payablesService.unprocess(dto.ids);
  }

  // tandai lunas sekaligus
  @Post("pay")
  @HttpCode(200)
  @ApiOkResponse({ type: PayablesCountDto })
  @ApiBadRequestResponse({ description: "Tanggal bayar tidak masuk akal" })
  @ApiConflictResponse({ description: "Ada PO yang sudah lunas/batal" })
  pay(@Body() dto: PayPayablesDto): Promise<PayablesCountDto> {
    return this.payablesService.pay(dto);
  }
}
