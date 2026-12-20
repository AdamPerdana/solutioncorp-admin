import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { isDemoMode } from "../../lib/demo.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import type {
  ChangePasswordDto,
  CreateAdminDto,
  UpdateAdminDto,
} from "./dto/admins.dto.js";

const SELECT = {
  id: true,
  name: true,
  username: true,
  isActive: true,
  isMaster: true,
} as const;

@Injectable()
export class AdminsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.admin.findMany({
      select: SELECT,
      orderBy: [{ isMaster: "desc" }, { name: "asc" }],
    });
  }

  async create(dto: CreateAdminDto) {
    try {
      return await this.prisma.admin.create({
        data: {
          name: dto.name.trim(),
          username: dto.username,
          passwordHash: await hashPassword(dto.password),
        },
        select: SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException(`Username "${dto.username}" sudah dipakai`);
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateAdminDto) {
    const admin = await this.findOne(id);
    // biar master ga kekunci dari aplikasinya sendiri
    if (admin.isMaster && dto.isActive === false) {
      throw new BadRequestException("Akun master tidak bisa dinonaktifkan");
    }

    return this.prisma.admin.update({
      where: { id },
      data: { name: dto.name?.trim(), isActive: dto.isActive },
      select: SELECT,
    });
  }

  async resetPassword(id: number, password: string) {
    await this.findOne(id);
    await this.prisma.admin.update({
      where: { id },
      data: { passwordHash: await hashPassword(password) },
    });
  }

  async changeOwnPassword(id: number, dto: ChangePasswordDto) {
    // akun demo dipake rame-rame, jangan sampe ada yang ganti
    if (isDemoMode()) {
      throw new ForbiddenException(
        "Ganti password tidak tersedia di mode demo",
      );
    }

    const admin = await this.findOne(id);
    const ok = await verifyPassword(dto.currentPassword, admin.passwordHash);
    if (!ok) throw new BadRequestException("Password lama salah");

    await this.prisma.admin.update({
      where: { id },
      data: { passwordHash: await hashPassword(dto.newPassword) },
    });
  }

  private async findOne(id: number) {
    const admin = await this.prisma.admin.findUnique({ where: { id } });
    if (!admin) throw new NotFoundException("Admin tidak ditemukan");
    return admin;
  }
}
