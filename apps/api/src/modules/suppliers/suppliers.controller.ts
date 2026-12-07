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
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { SuppliersService } from "./suppliers.service.js";
import { CreateSupplierDto } from "./dto/create-supplier.dto.js";
import { SupplierListResponseDto } from "./dto/supplier-list-response.dto.js";
import { SupplierResponseDto } from "./dto/supplier-response.dto.js";
import { QuerySupplierDto } from "./dto/query-supplier.dto.js";
import { UpdateSupplierDto } from "./dto/update-supplier.dto.js";

@Controller("suppliers")
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  // GET /suppliers?search=...&status=...&page=...&limit=...
  @Get()
  @ApiOkResponse({ type: SupplierListResponseDto })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(@Query() query: QuerySupplierDto): Promise<SupplierListResponseDto> {
    return this.suppliersService.findAll(query);
  }

  // GET /suppliers/1
  @Get(":id")
  @ApiOkResponse({ type: SupplierResponseDto })
  @ApiBadRequestResponse({ description: "id bukan angka" })
  @ApiNotFoundResponse({ description: "Supplier tidak ditemukan" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<SupplierResponseDto> {
    return this.suppliersService.findOne(id);
  }

  // POST /suppliers
  @Post()
  @ApiCreatedResponse({ type: SupplierResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  create(@Body() dto: CreateSupplierDto): Promise<SupplierResponseDto> {
    return this.suppliersService.create(dto);
  }

  // PATCH /suppliers/1
  @Patch(":id")
  @ApiOkResponse({ type: SupplierResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  @ApiNotFoundResponse({ description: "Supplier tidak ditemukan" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.update(id, dto);
  }
}
