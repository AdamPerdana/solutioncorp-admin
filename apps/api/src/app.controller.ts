import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { ApiOkResponse, ApiServiceUnavailableResponse } from "@nestjs/swagger";
import { Public } from "./modules/auth/decorators/public.decorator.js";
import { PrismaService } from "./prisma/prisma.service.js";

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  // buat cek server hidup + database nyambung, dipakai Uptime Kuma & Docker
  @Public()
  @Get("health")
  @ApiOkResponse({ schema: { example: { status: "ok" } } })
  @ApiServiceUnavailableResponse({ description: "Database tidak bisa diakses" })
  async health() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException("Database tidak bisa diakses");
    }
    return { status: "ok" };
  }
}
