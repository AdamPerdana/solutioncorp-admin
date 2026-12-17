import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { Public } from "../auth/decorators/public.decorator.js";
import { CompanyProfileService } from "./company-profile.service.js";

// buat halaman login: cuma nama, data lain tetap butuh login
@Controller("public/company-name")
@Public()
@Throttle({ default: { limit: 10, ttl: 60_000 } })
export class PublicCompanyController {
  constructor(private readonly companyProfileService: CompanyProfileService) {}

  @Get()
  @ApiOkResponse({ description: '{ "name": "PT Contoh" } atau name null' })
  async name(): Promise<{ name: string | null }> {
    const profile = await this.companyProfileService.findOne();
    return { name: profile?.name ?? null };
  }
}
