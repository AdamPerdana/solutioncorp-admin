import {
  Body,
  Controller,
  Get,
  HttpCode,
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
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import {
  CreateExpenseDto,
  ExpenseResponseDto,
  ExpensesResponseDto,
  QueryExpenseDto,
  UpdateExpenseDto,
} from "./dto/expense.dto.js";
import { ExpensesService } from "./expenses.service.js";

@Controller("expenses")
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  @ApiOkResponse({ type: ExpensesResponseDto })
  findAll(@Query() query: QueryExpenseDto): Promise<ExpensesResponseDto> {
    return this.expensesService.findAll(query.month);
  }

  @Post()
  @ApiCreatedResponse({ type: ExpenseResponseDto })
  @ApiBadRequestResponse({
    description: "Data tidak valid / kategori nonaktif",
  })
  @ApiNotFoundResponse({ description: "Kategori tidak ditemukan" })
  create(
    @Body() dto: CreateExpenseDto,
    @CurrentAdmin() admin: AdminResponseDto,
  ): Promise<ExpenseResponseDto> {
    return this.expensesService.create(dto, admin.id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: ExpenseResponseDto })
  @ApiNotFoundResponse({ description: "Biaya tidak ditemukan" })
  @ApiConflictResponse({ description: "Biaya sudah dibatalkan" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.expensesService.update(id, dto);
  }

  @Post(":id/void")
  @HttpCode(200)
  @ApiOkResponse({ type: ExpenseResponseDto })
  @ApiNotFoundResponse({ description: "Biaya tidak ditemukan" })
  @ApiConflictResponse({ description: "Biaya sudah dibatalkan" })
  void(@Param("id", ParseIntPipe) id: number): Promise<ExpenseResponseDto> {
    return this.expensesService.void(id);
  }
}
