import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { Prisma } from "../../generated/prisma/client.js";
import { todayInJakarta } from "../../lib/dates.js";
import { formatDocumentNumber } from "../../lib/document-number.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import {
  CreateSalesInvoiceDto,
  CreateSalesInvoiceItemDto,
} from "./dto/create-sales-invoice.dto.js";
import { DeliverSalesInvoiceDto } from "./dto/deliver-sales-invoice.dto.js";
import { PaySalesInvoiceDto } from "./dto/pay-sales-invoice.dto.js";
import { QuerySalesInvoiceDto } from "./dto/query-sales-invoice.dto.js";
import { assertAmountFits } from "../../lib/money.js";

export type InvoiceItemDraft = {
  productId: number;
  sku: string;
  productName: string;
  qty: number;
  price: number;
  costPrice: number | null;
  subtotal: number;
};

type StockItem = { productId: number; productName: string; qty: number };
type PriceItem = { productId: number; price: number };
export type SupplierSnapshot = { id: number; name: string };

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

@Injectable()
export class SalesInvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  // daftar penjualan, terbaru di atas, filter cari/status/tanggal
  async findAll(query: QuerySalesInvoiceDto) {
    const where: Prisma.SalesInvoiceWhereInput = {};

    if (query.search) {
      where.OR = [
        { number: { contains: query.search } },
        { customerName: { contains: query.search } },
      ];
    }

    if (query.from || query.to) {
      where.date = {};
      if (query.from) where.date.gte = new Date(query.from);
      if (query.to) where.date.lte = new Date(query.to);
    }

    const today = todayInJakarta();

    if (query.status === "scheduled") {
      where.status = "SCHEDULED";
      where.voidedAt = null;
    } else if (query.status === "unpaid") {
      where.status = "FINAL";
      where.paidAt = null;
      where.voidedAt = null;
      where.dueDate = { gte: today };
    } else if (query.status === "overdue") {
      where.status = "FINAL";
      where.paidAt = null;
      where.voidedAt = null;
      where.dueDate = { lt: today };
    } else if (query.status === "paid") {
      where.paidAt = { not: null };
      where.voidedAt = null;
    } else if (query.status === "void") {
      where.voidedAt = { not: null };
    }

    const skip = (query.page - 1) * query.limit;
    const take = query.limit;

    const [data, total] = await Promise.all([
      this.prisma.salesInvoice.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take,
        include: { customer: { select: { phone: true } } },
      }),
      this.prisma.salesInvoice.count({ where }),
    ]);

    return { data, total, page: query.page, limit: query.limit };
  }

  // detail invoice + item + admin + PO dropship (kalau ada)
  async findOne(id: number) {
    const invoice = await this.prisma.salesInvoice.findUnique({
      where: { id },
      include: {
        items: true,
        customer: { select: { phone: true } },
        createdBy: { select: { id: true, name: true } },
        dropshipOrder: {
          select: { id: true, number: true, supplierName: true },
        },
      },
    });
    if (!invoice) {
      throw new NotFoundException("Invoice tidak ditemukan");
    }
    return invoice;
  }

  // simpan penjualan dari POS: cek → susun → transaction → detail
  async create(dto: CreateSalesInvoiceDto, adminId: number) {
    const customer = await this.getActiveCustomer(dto.customerId);
    const supplier =
      dto.fulfillment === "DROPSHIP"
        ? await this.getActiveSupplier(dto.supplierId!)
        : null;
    const products = await this.getActiveProducts(dto.items);

    const isFinal = dto.fulfillment !== "SCHEDULED";
    const productById = new Map(products.map((p) => [p.id, p]));

    // HPP dikunci cuma kalau barang langsung keluar
    const items: InvoiceItemDraft[] = dto.items.map((item) => {
      const product = productById.get(item.productId)!;
      return {
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        qty: item.qty,
        price: item.price,
        costPrice: isFinal ? product.costPrice : null,
        subtotal: item.qty * item.price,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal + dto.shippingCost;
    assertAmountFits(total);
    if (supplier) {
      assertAmountFits(
        items.reduce((sum, item) => sum + item.qty * item.costPrice!, 0),
        "Total PO dropship",
      );
    }

    const now = new Date();
    const date = new Date(dto.date);
    const termDays = dto.paymentOption === "TERM" ? dto.termDays! : 0;

    for (let attempt = 0; attempt < 3; attempt++) {
      const at = new Date(now.getTime() + attempt * 1000);

      try {
        const invoiceId = await this.prisma.$transaction(async (tx) => {
          const invoice = await tx.salesInvoice.create({
            data: {
              number: isFinal ? formatDocumentNumber("INV", at) : null,
              publicToken: randomBytes(16).toString("base64url"),
              status: isFinal ? "FINAL" : "SCHEDULED",
              isDropship: supplier !== null,
              customerId: customer.id,
              customerName: customer.name,
              customerPhone: customer.phone,
              shippingAddress: dto.shippingAddress?.trim() || null,
              date,
              deliveredAt: isFinal ? now : null,
              paymentMethod: dto.paymentOption === "TERM" ? "TEMPO" : "TUNAI",
              termDays,
              dueDate: addDays(date, termDays),
              paidAt: dto.paymentOption === "PAID" ? now : null,
              subtotal,
              shippingCost: dto.shippingCost,
              total,
              createdById: adminId,
              items: { create: items },
            },
          });

          if (dto.fulfillment === "WAREHOUSE") {
            await this.takeStock(tx, invoice.id, items, adminId);
          }
          if (isFinal) {
            await this.saveLastPrices(tx, customer.id, items);
          }
          if (supplier) {
            await this.createDropshipOrder(tx, {
              invoiceId: invoice.id,
              supplier,
              date,
              items,
              at,
              adminId,
            });
          }

          return invoice.id;
        });

        return this.findOne(invoiceId);
      } catch (error) {
        if (!this.isDuplicateNumber(error)) {
          throw error;
        }
      }
    }

    throw new ConflictException("Nomor invoice bentrok, coba simpan lagi");
  }

  // pesanan kirim nanti → terkirim: nomor, HPP, stok, harga terakhir
  async deliver(id: number, dto: DeliverSalesInvoiceDto, adminId: number) {
    const invoice = await this.findOne(id);

    if (invoice.voidedAt) {
      throw new ConflictException("Pesanan sudah dibatalkan");
    }
    if (invoice.status === "FINAL") {
      throw new ConflictException("Pesanan sudah terkirim");
    }

    const products = await this.prisma.product.findMany({
      where: { id: { in: invoice.items.map((item) => item.productId) } },
      select: { id: true, costPrice: true },
    });
    const costById = new Map(products.map((p) => [p.id, p.costPrice]));

    const now = new Date();
    const date = dto.date ? new Date(dto.date) : todayInJakarta();

    for (let attempt = 0; attempt < 3; attempt++) {
      const at = new Date(now.getTime() + attempt * 1000);

      try {
        await this.prisma.$transaction(async (tx) => {
          await tx.salesInvoice.update({
            where: { id },
            data: {
              number: formatDocumentNumber("INV", at),
              status: "FINAL",
              date,
              deliveredAt: now,
              dueDate: addDays(date, invoice.termDays),
              paidAt: dto.paid ? now : invoice.paidAt,
            },
          });

          for (const item of invoice.items) {
            await tx.salesInvoiceItem.update({
              where: { id: item.id },
              data: { costPrice: costById.get(item.productId) ?? 0 },
            });
          }

          await this.takeStock(tx, id, invoice.items, adminId);

          if (invoice.customerId) {
            await this.saveLastPrices(tx, invoice.customerId, invoice.items);
          }
        });

        return this.findOne(id);
      } catch (error) {
        if (!this.isDuplicateNumber(error)) {
          throw error;
        }
      }
    }

    throw new ConflictException("Nomor invoice bentrok, coba lagi");
  }

  // tandai lunas, tanggal bayar boleh mundur (transfer kemarin)
  async pay(id: number, dto: PaySalesInvoiceDto) {
    const invoice = await this.findOne(id);

    if (invoice.voidedAt) {
      throw new ConflictException("Invoice sudah dibatalkan");
    }
    if (invoice.status === "SCHEDULED") {
      throw new ConflictException(
        "Pesanan belum dikirim, tandai terkirim dulu",
      );
    }
    if (invoice.paidAt) {
      throw new ConflictException("Invoice sudah lunas");
    }

    const today = todayInJakarta();
    const date = dto.date ? new Date(dto.date) : today;

    if (date > today) {
      throw new BadRequestException("Tanggal bayar tidak boleh di masa depan");
    }
    if (date < invoice.date) {
      throw new BadRequestException(
        "Tanggal bayar tidak boleh sebelum tanggal invoice",
      );
    }

    // hari ini → jam sekarang, tanggal lain → tanggalnya saja
    const paidAt = date.getTime() === today.getTime() ? new Date() : date;

    await this.prisma.salesInvoice.update({
      where: { id },
      data: { paidAt },
    });
    return this.findOne(id);
  }

  async regenerateLink(id: number) {
    const invoice = await this.findOne(id);
    if (invoice.voidedAt) {
      throw new ConflictException("Invoice sudah dibatalkan");
    }

    await this.prisma.salesInvoice.update({
      where: { id },
      data: { publicToken: randomBytes(16).toString("base64url") },
    });
    return this.findOne(id);
  }

  // batal: gudang → stok balik, dropship → PO ikut batal, pesanan → tandai saja
  async void(id: number, reason: string, adminId: number) {
    const invoice = await this.findOne(id);

    if (invoice.voidedAt) {
      throw new ConflictException("Invoice sudah dibatalkan");
    }

    const now = new Date();
    const returnsStock = invoice.status === "FINAL" && !invoice.isDropship;

    await this.prisma.$transaction(async (tx) => {
      if (returnsStock) {
        for (const item of invoice.items) {
          const product = await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.qty } },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: "VOID",
              qty: item.qty,
              stockAfter: product.stock,
              salesInvoiceId: id,
              note: `Batal ${invoice.number}`,
              createdById: adminId,
            },
          });
        }
      }

      if (invoice.dropshipOrder) {
        await tx.purchaseOrder.update({
          where: { id: invoice.dropshipOrder.id },
          data: { voidedAt: now, voidReason: reason },
        });
      }

      await tx.salesInvoice.update({
        where: { id },
        data: { voidedAt: now, voidReason: reason },
      });
    });

    return this.findOne(id);
  }

  // rekap marketplace: gudang potong stok, dropship bikin hutang ke supplier
  async createMarketplaceInvoice(
    tx: Prisma.TransactionClient,
    input: {
      date: Date;
      supplier: SupplierSnapshot | null;
      items: InvoiceItemDraft[];
      at: Date;
      adminId: number;
    },
  ) {
    const now = new Date();
    const total = input.items.reduce((sum, item) => sum + item.subtotal, 0);
    assertAmountFits(total);

    const today = todayInJakarta();
    const paidAt = input.date.getTime() === today.getTime() ? now : input.date;

    const invoice = await tx.salesInvoice.create({
      data: {
        number: formatDocumentNumber("MP", input.at),
        publicToken: randomBytes(16).toString("base64url"),
        channel: "MARKETPLACE",
        status: "FINAL",
        isDropship: input.supplier !== null,
        customerName: "Marketplace",
        date: input.date,
        deliveredAt: now,
        paymentMethod: "TUNAI",
        dueDate: input.date,
        paidAt,
        subtotal: total,
        total,
        createdById: input.adminId,
        items: { create: input.items },
      },
    });

    if (input.supplier) {
      await this.createDropshipOrder(tx, {
        invoiceId: invoice.id,
        supplier: input.supplier,
        date: input.date,
        items: input.items,
        at: input.at,
        adminId: input.adminId,
      });
    } else {
      await this.takeStock(tx, invoice.id, input.items, input.adminId);
    }

    return { id: invoice.id, number: invoice.number!, total };
  }

  // customer harus ada & aktif
  private async getActiveCustomer(id: number) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException("Customer tidak ditemukan");
    }
    if (!customer.isActive) {
      throw new BadRequestException("Customer nonaktif");
    }
    return customer;
  }

  // supplier dropship harus ada & aktif
  private async getActiveSupplier(id: number): Promise<SupplierSnapshot> {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      throw new NotFoundException("Supplier tidak ditemukan");
    }
    if (!supplier.isActive) {
      throw new BadRequestException("Supplier nonaktif");
    }
    return { id: supplier.id, name: supplier.name };
  }

  // semua produk harus ada & aktif, diambil sekali query
  private async getActiveProducts(items: CreateSalesInvoiceItemDto[]) {
    const ids = items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: ids } },
    });
    if (products.length !== ids.length) {
      throw new NotFoundException("Produk tidak ditemukan");
    }
    const inactive = products.find((product) => !product.isActive);
    if (inactive) {
      throw new BadRequestException(`Produk ${inactive.name} nonaktif`);
    }
    return products;
  }

  // potong stok gudang, tolak kalau jadi minus (transaction ikut batal)
  private async takeStock(
    tx: Prisma.TransactionClient,
    invoiceId: number,
    items: StockItem[],
    adminId: number,
  ) {
    for (const item of items) {
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      });

      if (product.stock < 0) {
        throw new ConflictException(
          `Stok ${item.productName} tidak cukup (sisa ${product.stock + item.qty})`,
        );
      }

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          type: "SALE",
          qty: -item.qty,
          stockAfter: product.stock,
          salesInvoiceId: invoiceId,
          createdById: adminId,
        },
      });
    }
  }

  // harga terakhir: ada → diperbarui, belum ada → dibuat
  private async saveLastPrices(
    tx: Prisma.TransactionClient,
    customerId: number,
    items: PriceItem[],
  ) {
    for (const item of items) {
      await tx.customerPrice.upsert({
        where: {
          customerId_productId: { customerId, productId: item.productId },
        },
        update: { lastPrice: item.price },
        create: {
          customerId,
          productId: item.productId,
          lastPrice: item.price,
        },
      });
    }
  }

  // hutang ke supplier dropship, harga = harga modal, stok ga disentuh
  private async createDropshipOrder(
    tx: Prisma.TransactionClient,
    input: {
      invoiceId: number;
      supplier: SupplierSnapshot;
      date: Date;
      items: InvoiceItemDraft[];
      at: Date;
      adminId: number;
    },
  ) {
    const poItems = input.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      qty: item.qty,
      price: item.costPrice!,
      subtotal: item.qty * item.costPrice!,
    }));

    await tx.purchaseOrder.create({
      data: {
        number: formatDocumentNumber("PO", input.at),
        supplierId: input.supplier.id,
        supplierName: input.supplier.name,
        date: input.date,
        paymentMethod: "TEMPO",
        total: poItems.reduce((sum, item) => sum + item.subtotal, 0),
        isDropship: true,
        salesInvoiceId: input.invoiceId,
        createdById: input.adminId,
        items: { create: poItems },
      },
    });
  }

  // P2002 = pelanggaran unique (nomor INV/PO atau publicToken bentrok)
  isDuplicateNumber(error: unknown) {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    );
  }
}
