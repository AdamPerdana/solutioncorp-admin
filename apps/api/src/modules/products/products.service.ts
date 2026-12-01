import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateProductDto } from "./dto/create-product.dto.js";
import { QueryProductDto } from "./dto/query-product.dto.js";
import { UpdateProductDto } from "./dto/update-product.dto.js";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // list produk, bisa difilter search (nama/SKU) & status
  // filter ga dikirim = ambil semua
  findAll(query: QueryProductDto) {
    const where: Prisma.ProductWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { sku: { contains: query.search } },
      ];
    }

    if (query.status === "active") where.isActive = true;
    if (query.status === "inactive") where.isActive = false;

    return this.prisma.product.findMany({ where, orderBy: { name: "asc" } });
  }

  // ambil produk by id, ga ketemu = 404
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException("Produk tidak ditemukan");
    return product;
  }

  // bikin produk baru, SKU kembar = 409
  async create(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { sku: dto.sku },
    });
    if (existing) throw new ConflictException("SKU sudah dipakai");
    return this.prisma.product.create({ data: dto });
  }

  // edit produk + nonaktif, SKU dicek cuma kalau diganti
  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    if (dto.sku && dto.sku !== product.sku) {
      const existing = await this.prisma.product.findUnique({
        where: { sku: dto.sku },
      });
      if (existing) throw new ConflictException("SKU sudah dipakai");
    }

    return this.prisma.product.update({ where: { id }, data: dto });
  }
}
