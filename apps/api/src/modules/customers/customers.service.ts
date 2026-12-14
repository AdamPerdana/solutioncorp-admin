import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateCustomerDto } from "./dto/create-customer.dto.js";
import { QueryCustomerDto } from "./dto/query-customer.dto.js";
import { UpdateCustomerDto } from "./dto/update-customer.dto.js";

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  // list customer per halaman, bisa difilter search (nama/telepon/alamat) & status
  async findAll(query: QueryCustomerDto) {
    const where: Prisma.CustomerWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { phone: { contains: query.search } },
        { address: { contains: query.search } },
      ];
    }

    if (query.status === "active") where.isActive = true;
    if (query.status === "inactive") where.isActive = false;

    const skip = (query.page - 1) * query.limit;

    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        orderBy: { name: "asc" },
        skip,
        take: query.limit,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return { data, total, page: query.page, limit: query.limit };
  }

  // ambil 1 customer, ga ketemu = 404
  async findOne(id: number) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException("Customer tidak ditemukan");
    return customer;
  }

  // harga terakhir customer per produk, buat isi otomatis di POS
  async findPrices(id: number) {
    await this.findOne(id);
    return this.prisma.customerPrice.findMany({
      where: { customerId: id },
      select: { productId: true, lastPrice: true, updatedAt: true },
    });
  }

  // bikin customer baru
  create(dto: CreateCustomerDto) {
    return this.prisma.customer.create({ data: dto });
  }

  // edit customer + nonaktifkan, 404 kalau ga ada
  async update(id: number, dto: UpdateCustomerDto) {
    await this.findOne(id);
    return this.prisma.customer.update({ where: { id }, data: dto });
  }
}
