# RM SIDU

RM SIDU adalah aplikasi kasir dengan pemesanan pelanggan: REST API Spring Boot 3 (Java 17, Maven, JWT,
H2/PostgreSQL) dan frontend web React + TypeScript (Vite, Tailwind CSS, shadcn/ui).

Peran pengguna:

- **Pelanggan**: dashboard, buat pesanan (katalog + keranjang dalam satu halaman dengan perhitungan otomatis), riwayat pesanan (detail tanpa struk), tanpa poin/tier.
- **Kasir**: dashboard, pesanan masuk (polling 10 detik), detail pesanan, membayar TUNAI/QRIS, void, riwayat pesanan (filter, paginasi, cetak struk untuk SELESAI).
- **Pemilik**: dashboard dan grafik pendapatan (Recharts biru), kelola produk (termasuk foto produk), promo, akun kasir, laporan harian.

## Struktur proyek

```
project-root/
├── backend/     REST API Spring Boot (pom.xml, mvnw, src/, README.md)
├── frontend/    Web React + TypeScript (package.json, src/, public/, README.md)
├── README.md    File ini
└── .gitignore

Contoh variabel lingkungan ada di `backend/.env.example` dan `frontend/.env.example`.
```

Dokumentasi rinci ada di [backend/README.md](backend/README.md) dan [frontend/README.md](frontend/README.md).

## Menjalankan cepat (mode development)

Prasyarat: JDK 17 atau lebih baru, Maven 3.9+ (atau cache Maven Wrapper), Node.js 20+ dan npm.

1. Jalankan backend (terminal 1):

   ```bash
   cd backend
   ./mvnw clean package -DskipTests
   java -jar target/kasir-umkm-1.0.0.jar
   ```

   Backend berjalan di http://localhost:8080, memakai database H2 di `backend/data/kasir-dev`
   dan mengisi data seed saat database masih kosong. Swagger UI: http://localhost:8080/swagger-ui.html

2. Jalankan frontend (terminal 2):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Buka http://localhost:5173. Vite mem-proxy `/api` ke `http://localhost:8080`.

## Akun seed (profil dev)

| Peran | Username | Password | Halaman awal |
|-------|----------|----------|--------------|
| Pemilik | `pemilik` | `pemilik123` | `/pemilik` |
| Kasir | `kasir` | `kasir123` | `/kasir` |
| Pelanggan | `pelanggan` | `pelanggan123` | `/pelanggan` |

Contoh alur utama dan panduan uji manual ada di [frontend/README.md](frontend/README.md).

## Fitur backend di luar SRS

- CORS dari properti `app.cors.allowed-origins`.
- `GET /api/pengguna/saya`, `GET /api/produk?q=`, `PATCH /api/produk/{id}/stok`.
- `POST /api/produk/{id}/foto`, `DELETE /api/produk/{id}/foto`, `GET /uploads/**`.
- `POST /api/pesanan/pratinjau`, `GET /api/pesanan/{id}`.
- `GET /api/kasir/pesanan?status=&tanggal=`, `GET /api/kasir/riwayat`, `GET /api/laporan/rentang`, `GET /api/laporan/ringkasan`.
- Semua respons pesanan memuat `waktuDibuat`, `waktuBatasBayar`, `waktuServer`.

Rinciannya ada di [backend/README.md](backend/README.md).

## Variabel lingkungan

- Backend: `JWT_SECRET` (wajib prod), `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` (prod), `FIREBASE_CREDENTIALS_PATH` (opsional),
  `SERVER_PORT` (opsional), `CORS_ALLOWED_ORIGINS` (opsional). Contoh di `backend/.env.example`.
- Frontend: `VITE_API_BASE_URL` (opsional; kosong = pakai proxy Vite). Contoh di `frontend/.env.example`.

Jangan menaruh kredensial di repositori. `.gitignore` sudah mengabaikan `.env`, `secrets/`, `credentials/`,
`firebase-service-account*.json`, `serviceAccountKey*.json`, `data/`, `node_modules/`, `dist/`, dan `target/`.
