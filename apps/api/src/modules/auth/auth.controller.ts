import { Body, Controller, HttpCode, Post, Res } from "@nestjs/common";
import {
  ApiNoContentResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { Response } from "express";
import { ACCESS_TOKEN_COOKIE, getSessionHours } from "./auth.config.js";
import { AuthService } from "./auth.service.js";
import { AdminResponseDto } from "./dto/admin-response.dto.js";
import { LoginDto } from "./dto/login.dto.js";

// setting cookie, dipake waktu login & logout biar sama persis
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/login -> cek akun, simpan tiket di cookie
  @Post("login")
  @HttpCode(200)
  @ApiOkResponse({ type: AdminResponseDto })
  @ApiUnauthorizedResponse({ description: "Username atau password salah" })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AdminResponseDto> {
    const { token, admin } = await this.authService.login(dto);

    res.cookie(ACCESS_TOKEN_COOKIE, token, {
      ...cookieOptions,
      maxAge: getSessionHours() * 60 * 60 * 1000,
    });

    return admin;
  }

  // POST /auth/logout -> hapus cookie tiket
  @Post("logout")
  @HttpCode(204)
  @ApiNoContentResponse({ description: "Berhasil logout" })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions);
  }
}