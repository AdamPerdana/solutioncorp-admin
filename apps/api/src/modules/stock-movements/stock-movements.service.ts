import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreateStockAdjustmentDto } from "./dto/create-stock-adjustment.dto.js";
import { QueryStockMovementDto } from "./dto/query-stock-movement.dto.js";
import type { StockAdjustmentItemResultDto } from "./dto/stock-adjustment-result.dto.js";

@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  // kartu stok: info produk + riwayat mutasi, terbaru di atas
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

  // stock opname
  async adjust(dto: CreateStockAdjustmentDto, adminId: number) {
    const note = dto.note.trim();

    const items = await this.prisma.$transaction(async (tx) => {
      const results: StockAdjustmentItemResultDto[] = [];

      for (const item of dto.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        if (!product) {
          throw new NotFoundException("Produk tidak ditemukan");
        }

        const diff = item.physicalStock - product.stock;
        if (diff === 0) {
          continue;
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: item.physicalStock },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            type: "ADJUSTMENT",
            qty: diff,
            stockAfter: item.physicalStock,
            note,
            createdById: adminId,
          },
        });

        results.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          stockBefore: product.stock,
          stockAfter: item.physicalStock,
          diff,
        });
      }

      return results;
    });

    return { adjustedCount: items.length, items };
  }
}
