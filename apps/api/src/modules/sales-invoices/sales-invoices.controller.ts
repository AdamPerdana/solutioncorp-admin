import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import type { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import { CreateSalesInvoiceDto } from "./dto/create-sales-invoice.dto.js";
import { DeliverSalesInvoiceDto } from "./dto/deliver-sales-invoice.dto.js";
import { QuerySalesInvoiceDto } from "./dto/query-sales-invoice.dto.js";
import { SalesInvoiceListResponseDto } from "./dto/sales-invoice-list-response.dto.js";
import { SalesInvoiceDetailResponseDto } from "./dto/sales-invoice-response.dto.js";
import { VoidSalesInvoiceDto } from "./dto/void-sales-invoice.dto.js";
import { SalesInvoicesService } from "./sales-invoices.service.js";

@Controller("sales-invoices")
export class SalesInvoicesController {
  constructor(private readonly salesInvoicesService: SalesInvoicesService) {}

  @Get()
  @ApiOkResponse({ type: SalesInvoiceListResponseDto })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(
    @Query() query: QuerySalesInvoiceDto,
  ): Promise<SalesInvoiceListResponseDto> {
    return this.salesInvoicesService.findAll(query);
  }

  @Get(":id")
  @ApiOkResponse({ type: SalesInvoiceDetailResponseDto })
  @ApiNotFoundResponse({ description: "Invoice tidak ditemukan" })
  findOne(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<SalesInvoiceDetailResponseDto> {
    return this.salesInvoicesService.findOne(id);
  }

  // simpan penjualan dari POS
  @Post()
  @ApiCreatedResponse({ type: SalesInvoiceDetailResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid / nonaktif" })
  @ApiNotFoundResponse({
    description: "Customer, supplier, atau produk tidak ditemukan",
  })
  @ApiConflictResponse({ description: "Stok tidak cukup" })
  create(
    @Body() dto: CreateSalesInvoiceDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<SalesInvoiceDetailResponseDto> {
    return this.salesInvoicesService.create(dto, admin.id);
  }

  // pesanan kirim nanti → terkirim
  @Post(":id/deliver")
  @HttpCode(200)
  @ApiOkResponse({ type: SalesInvoiceDetailResponseDto })
  @ApiNotFoundResponse({ description: "Invoice tidak ditemukan" })
  @ApiConflictResponse({
    description: "Sudah terkirim / batal / stok tidak cukup",
  })
  deliver(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: DeliverSalesInvoiceDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<SalesInvoiceDetailResponseDto> {
    return this.salesInvoicesService.deliver(id, dto, admin.id);
  }

  @Post(":id/void")
  @HttpCode(200)
  @ApiOkResponse({ type: SalesInvoiceDetailResponseDto })
  @ApiNotFoundResponse({ description: "Invoice tidak ditemukan" })
  @ApiConflictResponse({ description: "Invoice sudah dibatalkan" })
  void(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: VoidSalesInvoiceDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<SalesInvoiceDetailResponseDto> {
    return this.salesInvoicesService.void(id, dto.reason, admin.id);
  }
}
