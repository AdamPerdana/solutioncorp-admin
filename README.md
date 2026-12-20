# Solution Corp Admin

Dashboard admin untuk PT Solution Corp Indonesia, buat catat penjualan, stok,
piutang, hutang, biaya, sampai laporan laba rugi. Bisa dipakai di laptop
maupun HP.

![Dashboard](screenshots/dashboard.png)

<p>
  <img src="screenshots/pos.png" width="49%" alt="POS" />
  <img src="screenshots/laba-rugi.png" width="49%" alt="Laba rugi" />
</p>

<img src="screenshots/dashboard-hp.png" width="260" alt="Dashboard di HP" />

## Fitur

- **Dashboard**: tugas hari ini, omzet & laba dibanding periode lalu, grafik penjualan, per channel, top produk & pelanggan, stok menipis
- **Penjualan**: POS, rekap marketplace harian, proforma (bikin PDF tanpa masuk pembukuan), pengiriman, nota bisa dibagi lewat link
- **Persediaan**: produk, purchase order, kartu stok, stock opname
- **Keuangan**: piutang (tagih lewat WA), hutang, biaya
- **Laporan**: laba rugi, penjualan, umur piutang & hutang, nilai persediaan
- **Pengaturan**: profil perusahaan, akun admin, kategori biaya, setup awal

## Tech stack

- **API**: NestJS, Prisma, MySQL, JWT (cookie), Swagger, Vitest
- **Web**: React, Vite, TypeScript, MUI, MUI X Charts, TanStack Query, React Router
- Monorepo pakai npm workspaces

## Struktur folder

```
apps/
  api/
    prisma/            schema & migration database
    src/modules/       satu folder per fitur (controller, service, dto, test)
    src/scripts/       create-admin
  web/
    src/features/      satu folder per halaman/fitur
    src/components/    komponen yang dipakai banyak fitur
    src/lib/           helper (api, format, tanggal, periode)
    src/layout/        sidebar & layout dashboard
```

Aturan di web: satu feature ga boleh import feature lain. Kalau ada yang
dipakai bareng, pindahin ke `components/` (UI) atau `lib/` (logic).

## Jalanin di lokal

Butuh Node.js dan MySQL.

```bash
npm install

# isi DATABASE_URL, JWT_SECRET, dll
cp apps/api/.env.example apps/api/.env

cd apps/api
npx prisma migrate dev --config prisma7.config.ts
npm run prisma:generate

# admin pertama otomatis jadi master
npm run create-admin
cd ../..

npm run start:dev -w apps/api   # http://localhost:3000, docs di /docs
npm run dev -w apps/web         # http://localhost:5173
```

## Testing & cek kode

```bash
npm test -w apps/api
npm run test:e2e -w apps/api
npm run lint -w apps/api
npm run lint -w apps/web
npm run build -w apps/api
npm run build -w apps/web
npm run format:check
```

## Catatan

Data di screenshot cuma contoh. Data asli ga ada di repo ini.
