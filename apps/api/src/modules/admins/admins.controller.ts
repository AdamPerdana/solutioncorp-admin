import {
  Body,
  Controller,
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
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOkResponse,
} from "@nestjs/swagger";
import { CurrentAdmin } from "../auth/decorators/current-admin.decorator.js";
import { MasterOnly } from "../auth/decorators/master-only.decorator.js";
import { AdminResponseDto } from "../auth/dto/admin-response.dto.js";
import { AdminsService } from "./admins.service.js";
import {
  AdminListItemDto,
  ChangePasswordDto,
  CreateAdminDto,
  ResetPasswordDto,
  UpdateAdminDto,
} from "./dto/admins.dto.js";

@Controller("admins")
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  // semua admin boleh ganti password sendiri
  @Patch("me/password")
  @HttpCode(204)
  @ApiNoContentResponse({ description: "Password diganti" })
  @ApiBadRequestResponse({ description: "Password lama salah" })
  changeOwnPassword(
    @CurrentAdmin() admin: AdminResponseDto,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.adminsService.changeOwnPassword(admin.id, dto);
  }

  @Get()
  @MasterOnly()
  @ApiOkResponse({ type: [AdminListItemDto] })
  @ApiForbiddenResponse({ description: "Khusus akun master" })
  findAll(): Promise<AdminListItemDto[]> {
    return this.adminsService.findAll();
  }

  @Post()
  @MasterOnly()
  @ApiCreatedResponse({ type: AdminListItemDto })
  @ApiConflictResponse({ description: "Username sudah dipakai" })
  create(@Body() dto: CreateAdminDto): Promise<AdminListItemDto> {
    return this.adminsService.create(dto);
  }

  @Patch(":id")
  @MasterOnly()
  @ApiOkResponse({ type: AdminListItemDto })
  @ApiBadRequestResponse({ description: "Master tidak bisa dinonaktifkan" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateAdminDto,
  ): Promise<AdminListItemDto> {
    return this.adminsService.update(id, dto);
  }

  @Post(":id/reset-password")
  @MasterOnly()
  @HttpCode(204)
  @ApiNoContentResponse({ description: "Password direset" })
  resetPassword(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.adminsService.resetPassword(id, dto.password);
  }
}
