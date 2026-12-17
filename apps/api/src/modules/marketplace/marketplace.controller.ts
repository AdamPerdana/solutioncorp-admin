import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import {
  AddCartLineDto,
  MarketplaceCartDto,
  SettleMarketplaceDto,
  SettleResultDto,
  UpdateCartLineDto,
} from "./dto/marketplace.dto.js";
import { MarketplaceService } from "./marketplace.service.js";

@Controller("marketplace")
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get("cart")
  @ApiOkResponse({ type: MarketplaceCartDto })
  getCart(): Promise<MarketplaceCartDto> {
    return this.marketplaceService.getCart();
  }

  @Post("cart")
  @HttpCode(200)
  @ApiOkResponse({ type: MarketplaceCartDto })
  @ApiBadRequestResponse({ description: "Produk / supplier nonaktif" })
  @ApiNotFoundResponse({ description: "Produk / supplier tidak ditemukan" })
  add(@Body() dto: AddCartLineDto): Promise<MarketplaceCartDto> {
    return this.marketplaceService.add(dto);
  }

  @Patch("cart/:id")
  @ApiOkResponse({ type: MarketplaceCartDto })
  @ApiNotFoundResponse({ description: "Baris tidak ditemukan" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateCartLineDto,
  ): Promise<MarketplaceCartDto> {
    return this.marketplaceService.update(id, dto);
  }

  @Delete("cart/:id")
  @ApiOkResponse({ type: MarketplaceCartDto })
  @ApiNotFoundResponse({ description: "Baris tidak ditemukan" })
  remove(@Param("id", ParseIntPipe) id: number): Promise<MarketplaceCartDto> {
    return this.marketplaceService.remove(id);
  }

  @Post("settle")
  @HttpCode(200)
  @ApiOkResponse({ type: SettleResultDto })
  @ApiBadRequestResponse({ description: "Keranjang kosong / tanggal salah" })
  @ApiConflictResponse({ description: "Stok gudang tidak cukup" })
  settle(
    @Body() dto: SettleMarketplaceDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<SettleResultDto> {
    return this.marketplaceService.settle(dto, admin.id);
  }
}
