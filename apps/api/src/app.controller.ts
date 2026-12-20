import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { ApiOkResponse, ApiServiceUnavailableResponse } from "@nestjs/swagger";
import { DEMO_PASSWORD, DEMO_USERNAME, isDemoMode } from "./lib/demo.js";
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

  // halaman login nampilin akun demo, di admin asli selalu demo: false
  @Public()
  @Get("public/demo")
  @ApiOkResponse({
    schema: { example: { demo: true, username: "demo", password: "demo123" } },
  })
  demo() {
    if (!isDemoMode()) return { demo: false };
    return { demo: true, username: DEMO_USERNAME, password: DEMO_PASSWORD };
  }
}
