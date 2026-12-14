import { Controller, Get, Param, Query } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiProduces,
  ApiQuery,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { pdfFile } from "../../lib/pdf.js";
import { Public } from "../auth/decorators/public.decorator.js";
import { PublicInvoiceResponseDto } from "./dto/public-invoice-response.dto.js";
import { PublicInvoicesService } from "./public-invoices.service.js";

// dibuka customer lewat link , tanpa login
@Public()
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller("public/invoices")
export class PublicInvoicesController {
  constructor(private readonly publicInvoicesService: PublicInvoicesService) {}

  // GET /public/invoices/<token>
  @Get(":token")
  @ApiOkResponse({ type: PublicInvoiceResponseDto })
  @ApiNotFoundResponse({ description: "Invoice tidak ditemukan" })
  findOne(@Param("token") token: string): Promise<PublicInvoiceResponseDto> {
    return this.publicInvoicesService.findByToken(token);
  }

  // GET /public/invoices/<token>/pdf → dibuka di tab
  // GET /public/invoices/<token>/pdf?download=1 → langsung diunduh
  @Get(":token/pdf")
  @ApiProduces("application/pdf")
  @ApiQuery({ name: "download", required: false, example: "1" })
  @ApiOkResponse({ description: "File PDF invoice" })
  @ApiNotFoundResponse({ description: "Invoice tidak ditemukan" })
  async pdf(
    @Param("token") token: string,
    @Query("download") download?: string,
  ) {
    const { buffer, fileName } = await this.publicInvoicesService.pdf(token);
    return pdfFile(buffer, fileName, download ? "attachment" : "inline");
  }
}
