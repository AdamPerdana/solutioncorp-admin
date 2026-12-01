import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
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
import { ProductsService } from "./products.service.js";
import { CreateProductDto } from "./dto/create-product.dto.js";
import { ProductResponseDto } from "./dto/product-response.dto.js";
import { QueryProductDto } from "./dto/query-product.dto.js";
import { UpdateProductDto } from "./dto/update-product.dto.js";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // GET /products?search=...&status=...
  @Get()
  @ApiOkResponse({ type: [ProductResponseDto] })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(@Query() query: QueryProductDto): Promise<ProductResponseDto[]> {
    return this.productsService.findAll(query);
  }

  // GET /products/1
  @Get(":id")
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({ description: "id bukan angka" })
  @ApiNotFoundResponse({ description: "Produk tidak ditemukan" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<ProductResponseDto> {
    return this.productsService.findOne(id);
  }

  // POST /products
  @Post()
  @ApiCreatedResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  @ApiConflictResponse({ description: "SKU sudah dipakai" })
  create(@Body() dto: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(dto);
  }

  // PATCH /products/1
  @Patch(":id")
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  @ApiNotFoundResponse({ description: "Produk tidak ditemukan" })
  @ApiConflictResponse({ description: "SKU sudah dipakai" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, dto);
  }
}
