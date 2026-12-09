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
import { CreatePurchaseOrderDto } from "./dto/create-purchase-order.dto.js";
import { PurchaseOrderListResponseDto } from "./dto/purchase-order-list-response.dto.js";
import { PurchaseOrderDetailResponseDto } from "./dto/purchase-order-response.dto.js";
import { QueryPurchaseOrderDto } from "./dto/query-purchase-order.dto.js";
import { VoidPurchaseOrderDto } from "./dto/void-purchase-order.dto.js";
import { PurchaseOrdersService } from "./purchase-orders.service.js";

@Controller("purchase-orders")
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrdersService: PurchaseOrdersService) {}

  @Get()
  @ApiOkResponse({ type: PurchaseOrderListResponseDto })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(
    @Query() query: QueryPurchaseOrderDto,
  ): Promise<PurchaseOrderListResponseDto> {
    return this.purchaseOrdersService.findAll(query);
  }

  @Get(":id")
  @ApiOkResponse({ type: PurchaseOrderDetailResponseDto })
  @ApiBadRequestResponse({ description: "id bukan angka" })
  @ApiNotFoundResponse({ description: "PO tidak ditemukan" })
  findOne(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<PurchaseOrderDetailResponseDto> {
    return this.purchaseOrdersService.findOne(id);
  }

  // admin yang login di ambil namanya
  @Post()
  @ApiCreatedResponse({ type: PurchaseOrderDetailResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid / nonaktif" })
  @ApiNotFoundResponse({ description: "Supplier atau produk tidak ditemukan" })
  create(
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<PurchaseOrderDetailResponseDto> {
    return this.purchaseOrdersService.create(dto, admin.id);
  }

  @Post(":id/void")
  @HttpCode(200)
  @ApiOkResponse({ type: PurchaseOrderDetailResponseDto })
  @ApiNotFoundResponse({ description: "PO tidak ditemukan" })
  @ApiConflictResponse({ description: "PO sudah batal / stok tidak cukup" })
  void(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: VoidPurchaseOrderDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<PurchaseOrderDetailResponseDto> {
    return this.purchaseOrdersService.void(id, dto.reason, admin.id);
  }
}
