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
import { CustomersService } from "./customers.service.js";
import { CreateCustomerDto } from "./dto/create-customer.dto.js";
import { CustomerListResponseDto } from "./dto/customer-list-response.dto.js";
import { CustomerResponseDto } from "./dto/customer-response.dto.js";
import { QueryCustomerDto } from "./dto/query-customer.dto.js";
import { UpdateCustomerDto } from "./dto/update-customer.dto.js";

@Controller("customers")
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  // GET /customers?search=...&status=...&page=...&limit=...
  @Get()
  @ApiOkResponse({ type: CustomerListResponseDto })
  @ApiBadRequestResponse({ description: "Filter tidak valid" })
  findAll(@Query() query: QueryCustomerDto): Promise<CustomerListResponseDto> {
    return this.customersService.findAll(query);
  }

  // GET /customers/1
  @Get(":id")
  @ApiOkResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: "id bukan angka" })
  @ApiNotFoundResponse({ description: "Customer tidak ditemukan" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<CustomerResponseDto> {
    return this.customersService.findOne(id);
  }

  // POST /customers
  @Post()
  @ApiCreatedResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  create(@Body() dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    return this.customersService.create(dto);
  }

  // PATCH /customers/1
  @Patch(":id")
  @ApiOkResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  @ApiNotFoundResponse({ description: "Customer tidak ditemukan" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    return this.customersService.update(id, dto);
  }
}
