import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { AdminResponseDto } from "../dto/admin-response.dto.js";

// request yang sudah lolos, ada data admin 
export type AuthenticatedRequest = Request & { admin: AdminResponseDto };

// ambil admin yang lagi login, dipake di controller: @CurrentAdmin() admin
export const CurrentAdmin = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().admin,
);