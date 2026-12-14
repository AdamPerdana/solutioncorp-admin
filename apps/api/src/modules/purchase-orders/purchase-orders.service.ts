import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { formatDocumentNumber } from "../../lib/document-number.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CreatePurchaseOrderDto } from "./dto/create-purchase-order.dto.js";
import { QueryPurchaseOrderDto } from "./dto/query-purchase-order.dto.js";
import { assertAmountFits } from "../../lib/money.js";

@Injectable()
export class PurchaseOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  // daftar PO terbaru di atas, cari nomor/supplier & filter status
  async findAll(query: QueryPurchaseOrderDto) {
    const where: Prisma.PurchaseOrderWhereInput = {};

    if (query.search) {
      where.OR = [
        { number: { contains: query.search } },
        { supplierName: { contains: query.search } },
      ];
    }

    // PO batal ga ikut lunas/hutang
    if (query.status === "paid") {
      where.paidAt = { not: null };
      where.voidedAt = null;
    } else if (query.status === "unpaid") {
      where.paidAt = null;
      where.voidedAt = null;
    } else if (query.status === "void") {
      where.voidedAt = { not: null };
    }

    const skip = (query.page - 1) * query.limit;
    const take = query.limit;

    const [data, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      this.prisma.purchaseOrder.count({ where }),
    ]);

    return { data, total, page: query.page, limit: query.limit };
  }

  // detail PO + item + nama admin
  async findOne(id: number) {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        items: true,
        createdBy: { select: { id: true, name: true } },
      },
    });
    if (!purchaseOrder) {
      throw new NotFoundException("PO tidak ditemukan");
    }
    return purchaseOrder;
  }

  // buat PO: cek → susun data → simpan dalam transaction
  async create(dto: CreatePurchaseOrderDto, adminId: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: dto.supplierId },
    });
    if (!supplier) {
      throw new NotFoundException("Supplier tidak ditemukan");
    }
    if (!supplier.isActive) {
      throw new BadRequestException("Supplier nonaktif");
    }

    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    if (products.length !== productIds.length) {
      throw new NotFoundException("Produk tidak ditemukan");
    }
    const inactive = products.find((product) => !product.isActive);
    if (inactive) {
      throw new BadRequestException(`Produk ${inactive.name} nonaktif`);
    }

    const productById = new Map(
      products.map((product) => [product.id, product]),
    );
    const items = dto.items.map((item) => ({
      productId: item.productId,
      productName: productById.get(item.productId)!.name,
      qty: item.qty,
      price: item.price,
      subtotal: item.qty * item.price,
    }));
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    assertAmountFits(total, "Total PO");
    const now = new Date();
    const paidAt = dto.paymentMethod === "TUNAI" ? now : null;

    // nomor bentrok → coba lagi +1 detik, maks 3x
    for (let attempt = 0; attempt < 3; attempt++) {
      const number = formatDocumentNumber(
        "PO",
        new Date(now.getTime() + attempt * 1000),
      );

      try {
        const purchaseOrderId = await this.prisma.$transaction(async (tx) => {
          const purchaseOrder = await tx.purchaseOrder.create({
            data: {
              number,
              supplierId: supplier.id,
              supplierName: supplier.name,
              date: new Date(dto.date),
              paymentMethod: dto.paymentMethod,
              paidAt,
              total,
              createdById: adminId,
              items: { create: items },
            },
          });

          for (const item of items) {
            const product = await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.qty } },
            });

            await tx.stockMovement.create({
              data: {
                productId: item.productId,
                type: "PURCHASE",
                qty: item.qty,
                stockAfter: product.stock,
                purchaseOrderId: purchaseOrder.id,
                createdById: adminId,
              },
            });
          }

          return purchaseOrder.id;
        });

        return this.findOne(purchaseOrderId);
      } catch (error) {
        if (!this.isDuplicateNumber(error)) {
          throw error;
        }
      }
    }

    throw new ConflictException("Nomor PO bentrok, coba simpan lagi");
  }

  // batalkan PO: stok dikurangi lagi, ditolak kalau stok ga cukup
  async void(id: number, reason: string, adminId: number) {
    const purchaseOrder = await this.findOne(id);

    if (purchaseOrder.voidedAt) {
      throw new ConflictException("PO sudah dibatalkan");
    }

    // PO dropship ga pernah nambah stok, batalnya lewat invoice
    if (purchaseOrder.isDropship) {
      throw new ConflictException("PO dropship dibatalkan lewat invoice-nya");
    }

    await this.prisma.$transaction(async (tx) => {
      for (const item of purchaseOrder.items) {
        const product = await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.qty } },
        });

        // barang udah kejual, stok ga cukup buat ditarik
        if (product.stock < 0) {
          throw new ConflictException(
            `Stok ${item.productName} tidak cukup untuk membatalkan PO`,
          );
        }

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "VOID",
            qty: -item.qty,
            stockAfter: product.stock,
            purchaseOrderId: purchaseOrder.id,
            note: `Batal ${purchaseOrder.number}`,
            createdById: adminId,
          },
        });
      }

      await tx.purchaseOrder.update({
        where: { id },
        data: { voidedAt: new Date(), voidReason: reason },
      });
    });

    return this.findOne(id);
  }

  // P2002 = nomor PO bentrok
  private isDuplicateNumber(error: unknown) {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    );
  }
}
