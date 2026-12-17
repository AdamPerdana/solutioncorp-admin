import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../../prisma/prisma.service.js";
import { ACCESS_TOKEN_COOKIE } from "../auth.config.js";
import type { AuthenticatedRequest } from "../decorators/current-admin.decorator.js";
import { MASTER_ONLY_KEY } from "../decorators/master-only.decorator.js";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext) {
    // endpoint @Public() langsung lolos
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    // ambil tiket dari cookie
    const token: string | undefined = request.cookies?.[ACCESS_TOKEN_COOKIE];
    if (!token) throw new UnauthorizedException("Silakan login dulu");

    // cek tiketnya
    let payload: { sub: number };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException("Sesi habis, silakan login lagi");
    }

    // cek admin masih ada & masih aktif
    const admin = await this.prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        username: true,
        name: true,
        isActive: true,
        isMaster: true,
      },
    });
    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Akun tidak aktif");
    }

    // simpen data admin buat dipake controller
    const masterOnly = this.reflector.getAllAndOverride<boolean>(
      MASTER_ONLY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (masterOnly && !admin.isMaster) {
      throw new ForbiddenException("Khusus akun master");
    }

    request.admin = {
      id: admin.id,
      username: admin.username,
      name: admin.name,
      isMaster: admin.isMaster,
    };
    return true;
  }
}
