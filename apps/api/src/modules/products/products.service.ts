import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateProductDto } from "./dto/create-product.dto.js";
import { UpdateProductDto } from "./dto/update-product.dto.js";

@Injectable()
export class ProductsService {
  // minta akses database, disimpen di this.prisma
  constructor(private readonly prisma: PrismaService) {}

  // ambil semua produk, urut nama A-Z acending
  findAll() {
    return this.prisma.product.findMany({
      orderBy: { name: "asc" },
    });
  }

  // ambil 1 produk by id, kalau nggak ada -> 404
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException("Produk tidak ditemukan");
    }

    return product;
  }

  // tambah produk, kalau SKU udah dipake -> 409
  async create(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { sku: dto.sku },
    });

    if (existing) {
      throw new ConflictException("SKU sudah dipakai");
    }

    return this.prisma.product.create({
      data: dto,
    });
  }

  // edit produk (termasuk nonaktifkan lewat isActive)
  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id); // 404 kalau ga ada

    // cek SKU 
    if (dto.sku && dto.sku !== product.sku) {
      const existing = await this.prisma.product.findUnique({
        where: { sku: dto.sku },
      });
      if (existing) throw new ConflictException("SKU sudah dipakai");
    }

    return this.prisma.product.update({ where: { id }, data: dto });
  }
}