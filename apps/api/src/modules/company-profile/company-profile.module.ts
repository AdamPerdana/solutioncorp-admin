import { Module } from "@nestjs/common";
import { CompanyProfileController } from "./company-profile.controller.js";
import { CompanyProfileService } from "./company-profile.service.js";
import { PublicCompanyController } from "./public-company.controller.js";

@Module({
  controllers: [CompanyProfileController, PublicCompanyController],
  providers: [CompanyProfileService],
  exports: [CompanyProfileService],
})
export class CompanyProfileModule {}
