import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateSupplierDto } from "./dto/create-supplier.dto.js";
import { QuerySupplierDto } from "./dto/query-supplier.dto.js";
import { UpdateSupplierDto } from "./dto/update-supplier.dto.js";

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  // list supplier per halaman, bisa difilter search (nama/telepon/alamat) & status
  async findAll(query: QuerySupplierDto) {
    const where: Prisma.SupplierWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { phone: { contains: query.search } },
        { address: { contains: query.search } },
      ];
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const skip = (query.page - 1) * query.limit;
    const take = query.limit;

    const [data, total] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        orderBy: { name: "asc" },
        skip,
        take,
      }),
      this.prisma.supplier.count({ where }),
    ]);

    return { data, total, page: query.page, limit: query.limit };
  }

  // ambil 1 supplier, ga ketemu = 404
  async findOne(id: number) {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      throw new NotFoundException("Supplier tidak ditemukan");
    }
    return supplier;
  }

  // bikin supplier baru
  create(dto: CreateSupplierDto) {
    return this.prisma.supplier.create({ data: dto });
  }

  // edit supplier + nonaktifkan, 404 kalau ga ada
  async update(id: number, dto: UpdateSupplierDto) {
    await this.findOne(id);
    return this.prisma.supplier.update({ where: { id }, data: dto });
  }
}
