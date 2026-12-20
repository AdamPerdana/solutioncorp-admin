import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Public } from "./modules/auth/decorators/public.decorator.js";

@Controller()
export class AppController {
  // buat cek server hidup, dipakai Uptime Kuma
  @Public()
  @Get("health")
  @ApiOkResponse({ schema: { example: { status: "ok" } } })
  health() {
    return { status: "ok" };
  }
}
