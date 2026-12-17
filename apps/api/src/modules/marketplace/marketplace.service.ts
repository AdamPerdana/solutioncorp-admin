import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { todayInJakarta } from "../../lib/dates.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import {
  SalesInvoicesService,
  type InvoiceItemDraft,
  type SupplierSnapshot,
} from "../sales-invoices/sales-invoices.service.js";
import type {
  AddCartLineDto,
  MarketplaceCartDto,
  SettleMarketplaceDto,
  SettledInvoiceDto,
  SettleResultDto,
  UpdateCartLineDto,
} from "./dto/marketplace.dto.js";

const LINE_INCLUDE = {
  product: { select: { id: true, sku: true, name: true, stock: true } },
  supplier: { select: { id: true, name: true } },
} as const;

@Injectable()
export class MarketplaceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly salesInvoicesService: SalesInvoicesService,
  ) {}

  async getCart(): Promise<MarketplaceCartDto> {
    const lines = await this.prisma.marketplaceCartLine.findMany({
      include: LINE_INCLUDE,
      orderBy: [{ supplierId: "asc" }, { id: "asc" }],
    });

    const result = lines.map((line) => ({
      id: line.id,
      product: line.product,
      supplier: line.supplier,
      qty: line.qty,
      price: line.price,
      adds: line.adds,
      subtotal: line.qty * line.price,
    }));

    return {
      lines: result,
      totalQty: result.reduce((sum, line) => sum + line.qty, 0),
      total: result.reduce((sum, line) => sum + line.subtotal, 0),
    };
  }

  // produk + sumber yang sama → qty dijumlah
  async add(dto: AddCartLineDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) throw new NotFoundException("Produk tidak ditemukan");
    if (!product.isActive) {
      throw new BadRequestException(`Produk ${product.name} nonaktif`);
    }
    if (dto.supplierId) await this.getActiveSupplier(dto.supplierId);

    const key = `${dto.productId}:${dto.supplierId ?? 0}`;
    const existing = await this.prisma.marketplaceCartLine.findUnique({
      where: { key },
    });

    if (existing) {
      await this.prisma.marketplaceCartLine.update({
        where: { key },
        data: {
          qty: existing.qty + dto.qty,
          adds: appendAdd(existing.adds, existing.qty + dto.qty, dto.qty),
        },
      });
    } else {
      await this.prisma.marketplaceCartLine.create({
        data: {
          key,
          productId: dto.productId,
          supplierId: dto.supplierId ?? null,
          qty: dto.qty,
          price:
            (await this.lastMarketplacePrice(dto.productId)) ??
            product.defaultPrice,
          adds: String(dto.qty),
        },
      });
    }

    return this.getCart();
  }

  async update(id: number, dto: UpdateCartLineDto) {
    await this.findLine(id);
    await this.prisma.marketplaceCartLine.update({
      where: { id },
      data: {
        qty: dto.qty,
        adds: dto.qty === undefined ? undefined : String(dto.qty),
        price: dto.price,
      },
    });
    return this.getCart();
  }

  async remove(id: number) {
    await this.findLine(id);
    await this.prisma.marketplaceCartLine.delete({ where: { id } });
    return this.getCart();
  }

  // 1 rekap gudang + 1 rekap per supplier dropship, lalu keranjang dikosongkan
  async settle(
    dto: SettleMarketplaceDto,
    adminId: number,
  ): Promise<SettleResultDto> {
    const today = todayInJakarta();
    const date = dto.date ? new Date(dto.date) : today;
    if (date > today) {
      throw new BadRequestException("Tanggal rekap tidak boleh di masa depan");
    }

    const lines = await this.prisma.marketplaceCartLine.findMany({
      include: {
        product: true,
        supplier: { select: { id: true, name: true, isActive: true } },
      },
      orderBy: [{ supplierId: "asc" }, { id: "asc" }],
    });
    if (lines.length === 0) {
      throw new BadRequestException("Keranjang masih kosong");
    }

    type Group = {
      supplier: SupplierSnapshot | null;
      items: InvoiceItemDraft[];
    };
    const groups = new Map<number, Group>();
    for (const line of lines) {
      if (line.supplier && !line.supplier.isActive) {
        throw new BadRequestException(
          `Supplier ${line.supplier.name} nonaktif`,
        );
      }
      const groupId = line.supplierId ?? 0;
      const group: Group = groups.get(groupId) ?? {
        supplier: line.supplier
          ? { id: line.supplier.id, name: line.supplier.name }
          : null,
        items: [],
      };
      group.items.push({
        productId: line.product.id,
        sku: line.product.sku,
        productName: line.product.name,
        qty: line.qty,
        price: line.price,
        costPrice: line.product.costPrice,
        subtotal: line.qty * line.price,
      });
      groups.set(groupId, group);
    }

    const now = Date.now();
    const lineIds = lines.map((line) => line.id);

    for (let attempt = 0; attempt < 3; attempt++) {
      // tiap rekap beda 1 detik biar nomornya ga bentrok
      const start = now + attempt * groups.size * 1000;

      try {
        const invoices = await this.prisma.$transaction(async (tx) => {
          const saved: SettledInvoiceDto[] = [];
          let index = 0;
          for (const group of groups.values()) {
            const invoice =
              await this.salesInvoicesService.createMarketplaceInvoice(tx, {
                date,
                supplier: group.supplier,
                items: group.items,
                at: new Date(start + index * 1000),
                adminId,
              });
            saved.push({
              ...invoice,
              supplierName: group.supplier?.name ?? null,
            });
            index++;
          }
          await tx.marketplaceCartLine.deleteMany({
            where: { id: { in: lineIds } },
          });
          return saved;
        });

        return { invoices };
      } catch (error) {
        if (!this.salesInvoicesService.isDuplicateNumber(error)) throw error;
      }
    }

    throw new ConflictException("Nomor rekap bentrok, coba lagi");
  }

  private async findLine(id: number) {
    const line = await this.prisma.marketplaceCartLine.findUnique({
      where: { id },
    });
    if (!line) throw new NotFoundException("Baris keranjang tidak ditemukan");
    return line;
  }

  private async getActiveSupplier(id: number) {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) throw new NotFoundException("Supplier tidak ditemukan");
    if (!supplier.isActive) {
      throw new BadRequestException("Supplier nonaktif");
    }
    return supplier;
  }

  private async lastMarketplacePrice(productId: number) {
    const item = await this.prisma.salesInvoiceItem.findFirst({
      where: {
        productId,
        salesInvoice: { channel: "MARKETPLACE", voidedAt: null },
      },
      orderBy: { id: "desc" },
      select: { price: true },
    });
    return item?.price ?? null;
  }
}

// "10 + 100" + 5 → "10 + 100 + 5", kalau kepanjangan cukup totalnya
export function appendAdd(adds: string, total: number, qty: number) {
  const next = `${adds} + ${qty}`;
  return next.length > 255 ? String(total) : next;
}
