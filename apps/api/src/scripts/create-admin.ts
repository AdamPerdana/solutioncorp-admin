import "dotenv/config";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "../generated/prisma/client.js";
import { hashPassword } from "../modules/auth/password.js";
import { createAdapter } from "../prisma/prisma-adapter.js";

async function main() {
  const rl = createInterface({ input, output });
  const prisma = new PrismaClient({ adapter: createAdapter() });

  try {
    // form admin
    const username = (await rl.question("Username: ")).trim().toLowerCase();
    const name = (await rl.question("Nama: ")).trim();
    const password = await rl.question("Password (min. 8 karakter): ");

    // cek input
    if (!/^[a-z0-9._]{3,50}$/.test(username)) {
      throw new Error(
        "Username 3-50 karakter: huruf kecil, angka, titik, atau garis bawah",
      );
    }
    if (!name) throw new Error("Nama wajib diisi");
    if (password.length < 8) throw new Error("Password minimal 8 karakter");

    // username ga boleh sama
    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) throw new Error(`Username "${username}" sudah dipakai`);

    // admin pertama otomatis jadi master
    const masterCount = await prisma.admin.count({ where: { isMaster: true } });

    // simpan, password di-hash
    const admin = await prisma.admin.create({
      data: {
        username,
        name,
        passwordHash: await hashPassword(password),
        isMaster: masterCount === 0,
      },
    });

    console.log(
      `Admin "${admin.username}" berhasil dibuat${admin.isMaster ? " (master)" : ""}.`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

void main();
