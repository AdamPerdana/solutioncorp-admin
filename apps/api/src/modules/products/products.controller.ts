import { Body, Controller, Get, Param, ParseIntPipe, Post } from "@nestjs/common";
import { CreateProductDto } from "./dto/create-product.dto.js";
import { ProductsService } from "./products.service.js";

@Controller("products")
export class ProductsController {
  // minta ProductsService, disimpen di this.productsService
  constructor(private readonly productsService: ProductsService) {}

  // GET /products -> semua produk
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // GET /products/:id -> 1 produk, id diambil dari URL
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  // POST /products -> tambah produk, data diambil dari body
  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }
}