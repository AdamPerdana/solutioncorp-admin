import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../prisma/prisma.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { verifyPassword } from "./password.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const username = dto.username.trim().toLowerCase();
    const admin = await this.prisma.admin.findUnique({ where: { username } });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Username atau password salah");
    }

    const passwordOk = await verifyPassword(dto.password, admin.passwordHash);
    if (!passwordOk) {
      throw new UnauthorizedException("Username atau password salah");
    }

    const token = await this.jwt.signAsync({ sub: admin.id });

    return {
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        isMaster: admin.isMaster,
      },
    };
  }
}
