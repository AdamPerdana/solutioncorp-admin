import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaClient } from "../generated/prisma/client.js";
import { createAdapter } from "./prisma-adapter.js";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({ adapter: createAdapter() });
  }

  async onModuleInit() {
    await this.$queryRaw`SELECT 1`;
    this.logger.log("Database terhubung");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
