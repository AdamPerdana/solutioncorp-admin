import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiProduces,
} from "@nestjs/swagger";
import { pdfFile } from "../../lib/pdf.js";
import { CreateProformaDto } from "./dto/create-proforma.dto.js";
import { ProformasService } from "./proformas.service.js";

@Controller("proformas")
export class ProformasController {
  constructor(private readonly proformasService: ProformasService) {}

  // isi form → PDF, tidak disimpan
  @Post("pdf")
  @HttpCode(200)
  @ApiProduces("application/pdf")
  @ApiOkResponse({ description: "File PDF proforma / invoice" })
  @ApiBadRequestResponse({ description: "Isi form tidak valid" })
  @ApiConflictResponse({ description: "Profil perusahaan belum diisi" })
  async pdf(@Body() dto: CreateProformaDto) {
    const { buffer, fileName } = await this.proformasService.pdf(dto);
    return pdfFile(buffer, fileName);
  }
}
