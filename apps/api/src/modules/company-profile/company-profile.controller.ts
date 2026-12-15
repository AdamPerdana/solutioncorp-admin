import { Body, Controller, Get, Put } from "@nestjs/common";
import { ApiBadRequestResponse, ApiOkResponse } from "@nestjs/swagger";
import { CompanyProfileService } from "./company-profile.service.js";
import { CompanyProfileResponseDto } from "./dto/company-profile-response.dto.js";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto.js";

@Controller("company-profile")
export class CompanyProfileController {
  constructor(private readonly companyProfileService: CompanyProfileService) {}

  // GET /company-profile → null kalau belum pernah diisi
  @Get()
  @ApiOkResponse({ type: CompanyProfileResponseDto })
  findOne(): Promise<CompanyProfileResponseDto | null> {
    return this.companyProfileService.findOne();
  }

  // PUT /company-profile
  @Put()
  @ApiOkResponse({ type: CompanyProfileResponseDto })
  @ApiBadRequestResponse({ description: "Data tidak valid" })
  update(
    @Body() dto: UpdateCompanyProfileDto,
  ): Promise<CompanyProfileResponseDto> {
    return this.companyProfileService.update(dto);
  }
}
