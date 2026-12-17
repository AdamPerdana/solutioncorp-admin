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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import {
  CreateExpenseCategoryDto,
  ExpenseCategoryResponseDto,
  QueryExpenseCategoryDto,
  UpdateExpenseCategoryDto,
} from "./dto/expense-category.dto.js";
import { ExpenseCategoriesService } from "./expense-categories.service.js";

@Controller("expense-categories")
export class ExpenseCategoriesController {
  constructor(private readonly categoriesService: ExpenseCategoriesService) {}

  @Get()
  @ApiOkResponse({ type: [ExpenseCategoryResponseDto] })
  findAll(
    @Query() query: QueryExpenseCategoryDto,
  ): Promise<ExpenseCategoryResponseDto[]> {
    return this.categoriesService.findAll(query.status);
  }

  @Post()
  @ApiCreatedResponse({ type: ExpenseCategoryResponseDto })
  @ApiConflictResponse({ description: "Nama kategori sudah dipakai" })
  create(
    @Body() dto: CreateExpenseCategoryDto,
  ): Promise<ExpenseCategoryResponseDto> {
    return this.categoriesService.create(dto);
  }

  @Patch(":id")
  @ApiOkResponse({ type: ExpenseCategoryResponseDto })
  @ApiNotFoundResponse({ description: "Kategori tidak ditemukan" })
  @ApiConflictResponse({ description: "Nama kategori sudah dipakai" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateExpenseCategoryDto,
  ): Promise<ExpenseCategoryResponseDto> {
    return this.categoriesService.update(id, dto);
  }
}
