import { Module } from "@nestjs/common";
import { CompanyProfileModule } from "../company-profile/company-profile.module.js";
import { ProformasController } from "./proformas.controller.js";
import { ProformasService } from "./proformas.service.js";

@Module({
  imports: [CompanyProfileModule],
  controllers: [ProformasController],
  providers: [ProformasService],
})
export class ProformasModule {}
