# Solution Corp Admin

![CI](https://github.com/AdamPerdana/solutioncorp-admin/actions/workflows/ci.yml/badge.svg)

Dashboard admin untuk PT Solution Corp Indonesia, buat catat penjualan, stok,
piutang, hutang, biaya, sampai laporan laba rugi. Bisa dipakai di laptop
maupun HP, dan sudah dipakai untuk operasional usaha.

**Coba demo:** [demo.solutioncorp.id](https://demo.solutioncorp.id)
(username `demo`, password `demo123`). Datanya contoh dan direset tiap malam.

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
- **Deploy**: Docker, nginx, Cloudflare Tunnel, GitHub Actions (CI)
- Monorepo pakai npm workspaces

## Keputusan teknis

- **Nota ga pernah dihapus, cuma dibatalkan (void).** Riwayat penjualan, stok, dan piutang tetap utuh buat pembukuan.
- **Saldo awal dari sistem lama** (piutang & hutang) masuk lewat Setup Awal sebagai nota tanpa barang, jadi ga ganggu laporan penjualan dan laba.
- **Akun master dicek dari database tiap request**, bukan cuma dari token. Kalau hak master dicabut, langsung berlaku.
- **Rate limit pakai IP asli dari Cloudflare.** Di belakang tunnel semua request kelihatan dari IP yang sama, jadi tanpa ini 1 orang salah password bisa ngunci semua admin.
- **Satu image Docker buat produksi dan demo.** Bedanya cuma di env (`DEMO_MODE`), dan script reset demo dikunci 2 lapis: harus mode demo dan nama database harus mengandung "demo".
- **`/health` ikut ngecek database**, dipakai healthcheck Docker dan Uptime Kuma.
- **Backup database tiap malam** (mysqldump, simpan 14 hari) di disk terpisah dari data asli.

## Struktur folder

```
apps/
  api/
    prisma/            schema & migration database
    src/modules/       satu folder per fitur (controller, service, dto, test)
    src/scripts/       create-admin, reset-demo
    Dockerfile
  web/
    src/features/      satu folder per halaman/fitur
    src/components/    komponen yang dipakai banyak fitur
    src/lib/           helper (api, format, tanggal, periode)
    src/layout/        sidebar & layout dashboard
    Dockerfile, nginx.conf
docker-compose.prod.yml
```

Aturan di web: satu feature ga boleh import feature lain. Kalau ada yang
dipakai bareng, pindahin ke `components/` (UI) atau `lib/` (logic).

## Jalanin di lokal

Butuh Node.js 22 dan MySQL 8.

```bash
npm install
cp apps/api/.env.example apps/api/.env   # isi sesuai tabel di bawah

cd apps/api
npx prisma migrate dev --config prisma7.config.ts
npm run prisma:generate

# admin pertama otomatis jadi master
npm run create-admin
cd ../..

npm run start:dev -w apps/api   # http://localhost:3000, docs di /docs
npm run dev -w apps/web         # http://localhost:5173
```

### Env

| Nama                  | Isi                                                             |
| --------------------- | --------------------------------------------------------------- |
| `DATABASE_URL`        | `mysql://USER:PASSWORD@localhost:3306/solutioncorp_admin`       |
| `SHADOW_DATABASE_URL` | Database kosong khusus `migrate dev` (cuma di laptop)           |
| `JWT_SECRET`          | String random panjang, bikin pakai `openssl rand -base64 48`    |
| `SESSION_HOURS`       | Lama login sebelum harus masuk lagi (jam)                       |
| `DEMO_MODE`           | Opsional, `true` cuma buat server demo                          |
| `LOGIN_LIMIT`         | Opsional, batas percobaan login per 30 menit per IP (default 3) |

## Deploy

Jalan di server sendiri pakai Docker. MySQL satu container dipakai bareng
(tiap aplikasi punya database & user sendiri), web disajikan nginx yang
sekalian nerusin `/api` ke container API, dan dibuka ke internet lewat
Cloudflare Tunnel. Contoh env ada di `.env.production.example`.

```bash
docker compose --env-file .env.admin -f docker-compose.prod.yml up -d --build
```

## Testing & cek kode

Semua ini jalan otomatis di GitHub Actions tiap PR.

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

Data di screenshot dan demo cuma contoh. Data asli ga ada di repo ini.

Kode ini ditampilkan untuk portofolio. Hak cipta dilindungi, tidak untuk
dipakai ulang tanpa izin.

Dibuat oleh [Adam Perdana](https://github.com/AdamPerdana).
