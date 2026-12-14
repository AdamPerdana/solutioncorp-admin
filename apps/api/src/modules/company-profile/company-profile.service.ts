import { ConflictException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto.js";

// profil cuma 1 baris
const PROFILE_ID = 1;

@Injectable()
export class CompanyProfileService {
  constructor(private readonly prisma: PrismaService) {}

  // belum pernah diisi = null
  findOne() {
    return this.prisma.companyProfile.findUnique({
      where: { id: PROFILE_ID },
    });
  }

  // buat PDF & halaman publik: profil wajib sudah diisi
  async getOrFail() {
    const profile = await this.findOne();
    if (!profile) {
      throw new ConflictException(
        "Isi Profil Perusahaan dulu di menu Pengaturan",
      );
    }
    return profile;
  }

  // belum ada → dibuat, sudah ada → diubah
  update(dto: UpdateCompanyProfileDto) {
    const data = { ...dto, email: dto.email ?? null };

    return this.prisma.companyProfile.upsert({
      where: { id: PROFILE_ID },
      update: data,
      create: { id: PROFILE_ID, ...data },
    });
  }
}
