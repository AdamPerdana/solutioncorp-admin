import "dotenv/config";
import { randomBytes } from "node:crypto";
import { Prisma, PrismaClient } from "../generated/prisma/client.js";
import { todayInJakarta } from "../lib/dates.js";
import { DEMO_PASSWORD, DEMO_USERNAME, isDemoMode } from "../lib/demo.js";
import { formatDocumentNumber } from "../lib/document-number.js";
import { hashPassword } from "../modules/auth/password.js";
import { createAdapter } from "../prisma/prisma-adapter.js";

// kosongin database demo lalu isi data contoh 12 bulan ke belakang
// jalan tiap malam lewat cron: docker exec demo-api node dist/scripts/reset-demo.js

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS = 365;

// 2 kunci biar ga pernah kehapus database asli
function assertDemoDatabase() {
  if (!isDemoMode()) {
    throw new Error("Ditolak: reset-demo cuma jalan kalau DEMO_MODE=true");
  }
  const dbName = new URL(process.env.DATABASE_URL ?? "").pathname;
  if (!dbName.includes("demo")) {
    throw new Error(`Ditolak: database ${dbName} bukan database demo`);
  }
}

// urutan hapus dari anak ke induk
const TABLES = [
  "stock_movements",
  "sales_invoice_items",
  "purchase_order_items",
  "purchase_orders",
  "sales_invoices",
  "customer_prices",
  "marketplace_cart_lines",
  "expenses",
  "expense_categories",
  "products",
  "customers",
  "suppliers",
  "company_profile",
  "admins",
];

const PRODUCTS = [
  {
    sku: "PRD-001",
    name: "Tisu Gulung 10 Roll",
    price: 38_000,
    cost: 27_000,
    minStock: 40,
    weight: 1,
  },
  {
    sku: "PRD-002",
    name: "Sabun Cuci Piring 5L",
    price: 65_000,
    cost: 44_000,
    minStock: 15,
    weight: 0.7,
  },
  {
    sku: "PRD-003",
    name: "Kantong Plastik 1 Pak",
    price: 18_000,
    cost: 11_000,
    minStock: 50,
    weight: 0.9,
  },
  {
    sku: "PRD-004",
    name: "Gelas Plastik 16oz isi 50",
    price: 32_000,
    cost: 21_000,
    minStock: 30,
    weight: 0.6,
  },
  {
    sku: "PRD-005",
    name: "Sarung Tangan Plastik isi 100",
    price: 15_000,
    cost: 8_500,
    minStock: 30,
    weight: 0.5,
  },
  {
    sku: "PRD-006",
    name: "Lap Microfiber 3 pcs",
    price: 27_000,
    cost: 15_000,
    minStock: 20,
    weight: 0.35,
  },
];
// produk yang sengaja dibikin stoknya menipis
const LOW_STOCK_SKUS = ["PRD-002", "PRD-006"];

const CUSTOMERS = [
  { name: "Customer A", address: "Jakarta Barat", term: 14, weight: 1.6 },
  { name: "Customer B", address: "Tangerang", term: 7, weight: 1.2 },
  { name: "Customer C", address: "Bekasi", term: 0, weight: 1 },
  { name: "Customer D", address: "Depok", term: 30, weight: 0.8 },
  { name: "Customer E", address: "Jakarta Selatan", term: 0, weight: 0.9 },
  { name: "Customer F", address: "Bogor", term: 7, weight: 0.6 },
  { name: "Customer G", address: "Jakarta Timur", term: 14, weight: 0.5 },
  { name: "Customer H", address: "Bandung", term: 0, weight: 0.4 },
];

const EXPENSE_CATEGORIES = [
  "Gaji & Upah",
  "Sewa",
  "Ongkir Pembelian",
  "Transport & Pengiriman",
  "Listrik, Air & Internet",
  "Packing",
  "Biaya Marketplace",
  "Iklan & Promosi",
  "Perlengkapan Kantor",
  "Perawatan & Perbaikan",
  "Biaya Bank",
  "Lain-lain",
];

// random yang hasilnya selalu sama tiap reset
function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) =>
    min + Math.floor(next() * (max - min + 1));
  const pick = <T extends { weight: number }>(list: T[]) => {
    let roll = next() * list.reduce((sum, item) => sum + item.weight, 0);
    for (const item of list) {
      roll -= item.weight;
      if (roll <= 0) return item;
    }
    return list[list.length - 1];
  };
  return { next, int, pick };
}

function buildData(adminId: number) {
  const random = createRandom(20261221);
  const today = todayInJakarta();
  const dayAt = (offset: number) => new Date(today.getTime() + offset * DAY_MS);
  // tanggal + jam WIB, detik ditambah biar nomor dokumen ga bentrok
  let second = 0;
  const timeAt = (date: Date, hour: number) =>
    new Date(
      date.getTime() + (hour - 7) * 3_600_000 + (second++ % 3_600) * 1_000,
    );

  const products = PRODUCTS.map((p, i) => ({ ...p, id: i + 1, stock: 0 }));
  const customers = CUSTOMERS.map((c, i) => ({ ...c, id: i + 1 }));
  const suppliers = [
    { id: 1, name: "Supplier A" },
    { id: 2, name: "Supplier B" },
  ];

  const invoices: Prisma.SalesInvoiceCreateManyInput[] = [];
  const invoiceItems: Prisma.SalesInvoiceItemCreateManyInput[] = [];
  const orders: Prisma.PurchaseOrderCreateManyInput[] = [];
  const orderItems: Prisma.PurchaseOrderItemCreateManyInput[] = [];
  const movements: Prisma.StockMovementCreateManyInput[] = [];
  const expenses: Prisma.ExpenseCreateManyInput[] = [];
  const lastPrices = new Map<string, Prisma.CustomerPriceCreateManyInput>();

  const moveStock = (
    product: (typeof products)[number],
    qty: number,
    at: Date,
    ref: { salesInvoiceId?: number; purchaseOrderId?: number },
  ) => {
    product.stock += qty;
    movements.push({
      id: movements.length + 1,
      productId: product.id,
      type: qty > 0 ? "PURCHASE" : "SALE",
      qty,
      stockAfter: product.stock,
      ...ref,
      createdById: adminId,
      createdAt: at,
    });
  };

  const addOrder = (input: {
    supplier: (typeof suppliers)[number];
    date: Date;
    at: Date;
    lines: { product: (typeof products)[number]; qty: number }[];
    salesInvoiceId?: number;
  }) => {
    const id = orders.length + 1;
    const total = input.lines.reduce(
      (sum, l) => sum + l.qty * l.product.cost,
      0,
    );
    // tempo ke supplier dibayar ±3 minggu kemudian
    const payDay = new Date(input.date.getTime() + random.int(14, 28) * DAY_MS);
    orders.push({
      id,
      number: formatDocumentNumber("PO", input.at),
      supplierId: input.supplier.id,
      supplierName: input.supplier.name,
      date: input.date,
      paymentMethod: "TEMPO",
      paidAt: payDay < today ? payDay : null,
      total,
      isDropship: input.salesInvoiceId !== undefined,
      salesInvoiceId: input.salesInvoiceId ?? null,
      createdById: adminId,
      createdAt: input.at,
    });
    for (const line of input.lines) {
      orderItems.push({
        id: orderItems.length + 1,
        purchaseOrderId: id,
        productId: line.product.id,
        productName: line.product.name,
        qty: line.qty,
        price: line.product.cost,
        subtotal: line.qty * line.product.cost,
      });
    }
    return id;
  };

  const addInvoice = (input: {
    channel: "POS" | "MARKETPLACE";
    customer?: (typeof customers)[number];
    date: Date;
    at: Date;
    lines: { product: (typeof products)[number]; qty: number; price: number }[];
    dropship?: (typeof suppliers)[number];
    scheduled?: boolean;
  }) => {
    const id = invoices.length + 1;
    const final = !input.scheduled;
    const term = input.customer?.term ?? 0;
    const dueDate = new Date(input.date.getTime() + term * DAY_MS);
    const subtotal = input.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
    const shippingCost =
      input.channel === "POS" && random.next() < 0.2 ? 15_000 : 0;

    // tunai langsung lunas, kecuali COD 2 hari terakhir; tempo bayar sekitar jatuh tempo
    let paidAt: Date | null = null;
    if (final) {
      const daysAgo = Math.round(
        (today.getTime() - input.date.getTime()) / DAY_MS,
      );
      if (term === 0) {
        paidAt = daysAgo <= 1 && random.next() < 0.4 ? null : input.at;
      } else {
        const payDay = new Date(dueDate.getTime() + random.int(-5, 6) * DAY_MS);
        paidAt = payDay < today ? payDay : null;
      }
    }

    invoices.push({
      id,
      number: final
        ? formatDocumentNumber(input.channel === "POS" ? "INV" : "MP", input.at)
        : null,
      publicToken: randomBytes(16).toString("base64url"),
      channel: input.channel,
      status: final ? "FINAL" : "SCHEDULED",
      isDropship: input.dropship !== undefined,
      customerId: input.customer?.id ?? null,
      customerName: input.customer?.name ?? "Marketplace",
      customerPhone: input.customer
        ? `0800000000${String(input.customer.id).padStart(2, "0")}`
        : null,
      shippingAddress: input.scheduled
        ? `${input.customer?.address} (alamat contoh)`
        : null,
      date: input.date,
      deliveredAt: final ? input.at : null,
      paymentMethod: term > 0 ? "TEMPO" : "TUNAI",
      termDays: term,
      dueDate,
      paidAt,
      subtotal,
      shippingCost,
      total: subtotal + shippingCost,
      createdById: adminId,
      createdAt: input.at,
    });

    for (const line of input.lines) {
      invoiceItems.push({
        id: invoiceItems.length + 1,
        salesInvoiceId: id,
        productId: line.product.id,
        sku: line.product.sku,
        productName: line.product.name,
        qty: line.qty,
        price: line.price,
        costPrice: final ? line.product.cost : null,
        subtotal: line.qty * line.price,
      });
      if (final && !input.dropship) {
        moveStock(line.product, -line.qty, input.at, { salesInvoiceId: id });
      }
      if (final && input.customer) {
        lastPrices.set(`${input.customer.id}:${line.product.id}`, {
          customerId: input.customer.id,
          productId: line.product.id,
          lastPrice: line.price,
        });
      }
    }

    if (final && input.dropship) {
      addOrder({
        supplier: input.dropship,
        date: input.date,
        at: new Date(input.at.getTime() + 1_000),
        lines: input.lines,
        salesInvoiceId: id,
      });
    }
  };

  const pickLines = (
    min: number,
    max: number,
    qtyMin: number,
    qtyMax: number,
  ) => {
    const chosen = new Set<(typeof products)[number]>();
    const count = random.int(min, max);
    while (chosen.size < count) chosen.add(random.pick(products));
    return [...chosen].map((product) => ({
      product,
      qty: random.int(qtyMin, qtyMax) * 5,
    }));
  };

  const addExpense = (
    category: string,
    date: Date,
    amount: number,
    note: string,
  ) => {
    expenses.push({
      id: expenses.length + 1,
      date,
      amount,
      note,
      categoryId: EXPENSE_CATEGORIES.indexOf(category) + 1,
      createdById: adminId,
      createdAt: timeAt(date, 16),
    });
  };

  for (let offset = -(DAYS - 1); offset <= 0; offset++) {
    const date = dayAt(offset);
    const progress = (offset + DAYS) / DAYS;
    const weekday = date.getUTCDay();
    const month = date.getUTCMonth();
    // pelan-pelan naik, ada musim rame, minggu sepi
    const busy =
      (0.75 + 0.5 * progress) *
      (1 + 0.15 * Math.sin((month / 12) * 2 * Math.PI)) *
      (weekday === 0 ? 0.35 : weekday === 6 ? 0.75 : 1);

    // restock tiap senin (dan hari pertama)
    if (weekday === 1 || offset === -(DAYS - 1)) {
      const supplier = suppliers[Math.abs(offset) % 2];
      const lines = products
        .filter((p) => !(LOW_STOCK_SKUS.includes(p.sku) && offset > -7))
        .map((product) => ({
          product,
          qty: Math.max(
            0,
            Math.ceil((product.weight * 260 - product.stock) / 10) * 10,
          ),
        }))
        .filter((line) => line.qty > 0);
      if (lines.length > 0) {
        const at = timeAt(date, 8);
        const orderId = addOrder({ supplier, date, at, lines });
        for (const line of lines) {
          moveStock(line.product, line.qty, at, { purchaseOrderId: orderId });
        }
        addExpense(
          "Ongkir Pembelian",
          date,
          random.int(10, 20) * 10_000,
          `Ongkir ${supplier.name}`,
        );
      }
    }

    // penjualan POS
    const posCount = Math.round(busy * random.int(2, 5));
    for (let n = 0; n < posCount; n++) {
      const customer = random.pick(customers);
      const discount = customer.weight > 1 ? 0.95 : 1;
      const lines = pickLines(1, 3, 1, 6).map((line) => ({
        ...line,
        price: Math.round((line.product.price * discount) / 500) * 500,
      }));
      const at = timeAt(date, random.int(9, 17));

      if (random.next() < 0.25) {
        addInvoice({
          channel: "POS",
          customer,
          date,
          at,
          lines,
          dropship: suppliers[random.int(0, 1)],
        });
        continue;
      }
      const available = lines
        .map((line) => ({
          ...line,
          qty: Math.min(line.qty, line.product.stock),
        }))
        .filter((line) => line.qty > 0);
      if (available.length > 0) {
        addInvoice({ channel: "POS", customer, date, at, lines: available });
      }
    }

    // rekap marketplace harian, hari ini masih di keranjang
    if (offset < 0) {
      const lines = pickLines(2, 4, 1, 3)
        .map((line) => ({
          ...line,
          qty: Math.min(
            Math.round(line.qty * busy * 0.6) || 1,
            line.product.stock,
          ),
          price: Math.round((line.product.price * 0.93) / 500) * 500,
        }))
        .filter((line) => line.qty > 0);
      if (lines.length > 0) {
        addInvoice({
          channel: "MARKETPLACE",
          date,
          at: timeAt(date, 21),
          lines,
        });
      }
    }

    // biaya rutin
    const dayOfMonth = date.getUTCDate();
    if (dayOfMonth === 1) {
      addExpense("Gaji & Upah", date, 12_000_000, "Gaji karyawan");
      addExpense("Sewa", date, 4_500_000, "Sewa gudang");
      addExpense(
        "Iklan & Promosi",
        date,
        random.int(5, 15) * 100_000,
        "Iklan marketplace",
      );
      addExpense("Biaya Bank", date, 15_000, "Admin bulanan");
    }
    if (dayOfMonth === 5) {
      addExpense(
        "Listrik, Air & Internet",
        date,
        random.int(75, 95) * 10_000,
        "Listrik & internet",
      );
    }
    if (dayOfMonth === 10 || dayOfMonth === 25) {
      addExpense(
        "Packing",
        date,
        random.int(10, 25) * 10_000,
        "Kardus & lakban",
      );
    }
    if (dayOfMonth === 28) {
      addExpense(
        "Biaya Marketplace",
        date,
        random.int(30, 60) * 10_000,
        "Potongan marketplace",
      );
    }
    if (weekday === 6) {
      addExpense(
        "Transport & Pengiriman",
        date,
        random.int(15, 40) * 10_000,
        "Bensin & tol",
      );
    }
  }

  // pengiriman yang belum jalan: telat, hari ini, besok
  [-1, 0, 1].forEach((offset, i) => {
    const date = dayAt(offset);
    addInvoice({
      channel: "POS",
      customer: customers[i],
      date,
      at: timeAt(dayAt(Math.min(offset, 0) - 1), 10),
      lines: pickLines(1, 2, 2, 6).map((line) => ({
        ...line,
        price: line.product.price,
      })),
      scheduled: true,
    });
  });

  // minimal stok diatur biar 2 produk kelihatan menipis
  for (const product of products) {
    if (
      LOW_STOCK_SKUS.includes(product.sku) &&
      product.stock >= product.minStock
    ) {
      product.minStock = product.stock + 15;
    }
  }

  const cartLines = pickLines(2, 3, 1, 4).map((line, i) => ({
    id: i + 1,
    key: `${line.product.id}:0`,
    productId: line.product.id,
    supplierId: null,
    qty: line.qty,
    price: Math.round((line.product.price * 0.93) / 500) * 500,
    adds: String(line.qty),
  }));

  return {
    products: products.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      defaultPrice: p.price,
      costPrice: p.cost,
      stock: p.stock,
      minStock: p.minStock,
    })),
    customers: customers.map((c) => ({
      id: c.id,
      name: c.name,
      phone: `0800000000${String(c.id).padStart(2, "0")}`,
      address: c.address,
      defaultTermDays: c.term,
    })),
    suppliers: suppliers.map((s) => ({
      ...s,
      phone: `0811000000${String(s.id).padStart(2, "0")}`,
      address: "Jakarta (alamat contoh)",
      bankAccount: "BCA 0000000000 (contoh)",
    })),
    invoices,
    invoiceItems,
    orders,
    orderItems,
    movements,
    expenses,
    customerPrices: [...lastPrices.values()],
    cartLines,
  };
}

async function main() {
  assertDemoDatabase();
  const prisma = new PrismaClient({ adapter: createAdapter() });

  try {
    await prisma.$transaction(async (tx) => {
      for (const table of TABLES) {
        await tx.$executeRawUnsafe(`DELETE FROM \`${table}\``);
      }
    });
    for (const table of TABLES) {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE \`${table}\` AUTO_INCREMENT = 1`,
      );
    }

    const admin = await prisma.admin.create({
      data: {
        username: DEMO_USERNAME,
        name: "Admin Demo",
        passwordHash: await hashPassword(DEMO_PASSWORD),
      },
    });
    const data = buildData(admin.id);

    await prisma.companyProfile.create({
      data: {
        name: "PT Solution Corp Indonesia (Demo)",
        address: "Jakarta (alamat contoh)",
        phone: "080000000000",
        email: "demo@example.com",
        bankName: "BCA",
        bankAccount: "0000000000",
        bankHolder: "PT Solution Corp Indonesia",
      },
    });
    await prisma.expenseCategory.createMany({
      data: EXPENSE_CATEGORIES.map((name, i) => ({ id: i + 1, name })),
    });
    await prisma.product.createMany({ data: data.products });
    await prisma.customer.createMany({ data: data.customers });
    await prisma.supplier.createMany({ data: data.suppliers });
    await prisma.salesInvoice.createMany({ data: data.invoices });
    await prisma.salesInvoiceItem.createMany({ data: data.invoiceItems });
    await prisma.purchaseOrder.createMany({ data: data.orders });
    await prisma.purchaseOrderItem.createMany({ data: data.orderItems });
    await prisma.stockMovement.createMany({ data: data.movements });
    await prisma.expense.createMany({ data: data.expenses });
    await prisma.customerPrice.createMany({ data: data.customerPrices });
    await prisma.marketplaceCartLine.createMany({ data: data.cartLines });

    console.log(
      `Demo direset: ${data.invoices.length} nota, ${data.orders.length} PO, ${data.expenses.length} biaya`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
