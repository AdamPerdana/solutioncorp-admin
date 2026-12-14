import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { createAdapter } from "../prisma/prisma-adapter.js";

// data contoh generik: repo publik, jangan isi data asli di sini
const COMPANY = {
  name: "PT Contoh Indonesia",
  address: "Jl. Contoh No. 1, Jakarta",
  phone: "0800000000",
  email: "admin@contoh.id",
  bankName: "BCA",
  bankAccount: "1234567890",
  bankHolder: "PT Contoh Indonesia",
};

const INITIAL_STOCK = 100;

const PRODUCTS = [
  {
    sku: "PRD-001",
    name: "Produk A",
    defaultPrice: 5500,
    costPrice: 4000,
    minStock: 20,
  },
  {
    sku: "PRD-002",
    name: "Produk B",
    defaultPrice: 12000,
    costPrice: 9500,
    minStock: 10,
  },
  {
    sku: "PRD-003",
    name: "Produk C",
    defaultPrice: 45000,
    costPrice: 38000,
    minStock: 5,
  },
];

const CUSTOMERS = [
  {
    name: "Customer A",
    phone: "0800000001",
    address: "Jakarta",
    defaultTermDays: 0,
  },
  {
    name: "Customer B",
    phone: "0800000002",
    address: "Bekasi",
    defaultTermDays: 14,
  },
  {
    name: "Customer C",
    phone: "0800000003",
    address: "Tangerang",
    defaultTermDays: 30,
  },
];

const SUPPLIERS = [
  {
    name: "Supplier A",
    phone: "0800000101",
    address: "Jakarta",
    bankAccount: "BCA 1111111111 a.n. Supplier A",
  },
  {
    name: "Supplier B",
    phone: "0800000102",
    address: "Bandung",
    bankAccount: "BCA 2222222222 a.n. Supplier B",
  },
];

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("Seed tidak boleh dijalankan di production");
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient({ adapter: createAdapter() });

  try {
    const admin = await prisma.admin.findFirst({ orderBy: { id: "asc" } });
    if (!admin) {
      throw new Error(
        "Belum ada admin. Jalankan dulu: npm run create-admin -w apps/api",
      );
    }

    const profile = await prisma.companyProfile.findUnique({
      where: { id: 1 },
    });
    if (profile) {
      console.log("- Profil perusahaan sudah ada, dilewati");
    } else {
      await prisma.companyProfile.create({ data: { id: 1, ...COMPANY } });
      console.log("+ Profil perusahaan");
    }

    for (const product of PRODUCTS) {
      const exists = await prisma.product.findUnique({
        where: { sku: product.sku },
      });
      if (exists) {
        console.log(`- Produk ${product.sku} sudah ada, dilewati`);
        continue;
      }

      await prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: { ...product, stock: INITIAL_STOCK },
        });
        await tx.stockMovement.create({
          data: {
            productId: created.id,
            type: "ADJUSTMENT",
            qty: INITIAL_STOCK,
            stockAfter: INITIAL_STOCK,
            note: "Stok awal (seed)",
            createdById: admin.id,
          },
        });
      });
      console.log(`+ Produk ${product.sku} (stok ${INITIAL_STOCK})`);
    }

    for (const customer of CUSTOMERS) {
      const exists = await prisma.customer.findFirst({
        where: { name: customer.name },
      });
      if (exists) {
        console.log(`- ${customer.name} sudah ada, dilewati`);
        continue;
      }
      await prisma.customer.create({ data: customer });
      console.log(`+ ${customer.name}`);
    }

    for (const supplier of SUPPLIERS) {
      const exists = await prisma.supplier.findFirst({
        where: { name: supplier.name },
      });
      if (exists) {
        console.log(`- ${supplier.name} sudah ada, dilewati`);
        continue;
      }
      await prisma.supplier.create({ data: supplier });
      console.log(`+ ${supplier.name}`);
    }

    console.log("Seed selesai.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
