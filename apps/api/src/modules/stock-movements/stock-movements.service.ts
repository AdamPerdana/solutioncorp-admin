import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { QueryStockMovementDto } from "./dto/query-stock-movement.dto.js";

@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  // info produk + riwayat mutasi, terbaru di atas
  async findByProduct(productId: number, query: QueryStockMovementDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, sku: true, name: true, stock: true },
    });
    if (!product) {
      throw new NotFoundException("Produk tidak ditemukan");
    }

    const where = { productId };
    const skip = (query.page - 1) * query.limit;
    const take = query.limit;

    const [data, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take,
        select: {
          id: true,
          type: true,
          qty: true,
          stockAfter: true,
          note: true,
          createdAt: true,
          purchaseOrder: { select: { id: true, number: true } },
          createdBy: { select: { id: true, name: true } },
        },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return { product, data, total, page: query.page, limit: query.limit };
  }
}
