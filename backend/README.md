# Backend - RM SIDU

REST API Spring Boot 3.5 (Java 17, Maven) untuk RM SIDU: pelanggan memesan dan membayar di kasir,
pemilik mengelola produk (termasuk foto produk), promo, akun kasir, dan melihat laporan.

Stack: Spring Web, Spring Data JPA, Spring Security (JWT HS256, BCrypt), Validation, Spring Scheduling,
H2 (profil `dev`), PostgreSQL (profil `prod`), Firebase Admin SDK (FCM), Springdoc OpenAPI.
Tidak ada dependensi pengujian dan tidak ada file test.

## Menjalankan aplikasi

Prasyarat: JDK 17 atau lebih baru (diuji dengan JDK 21) dan Maven 3.9+.

```bash
cd backend
./mvnw clean package -DskipTests
java -jar target/kasir-umkm-1.0.0.jar
# atau
./mvnw spring-boot:run
```

Script `mvnw` memakai `mvn` di PATH bila ada. Bila tidak ada, script memakai distribusi Maven di cache
Maven Wrapper (`~/.m2/wrapper/dists`). Di Windows cmd.exe jalankan `bash mvnw clean package -DskipTests`.

- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs
- H2 Console (dev): http://localhost:8080/h2-console (JDBC URL `jdbc:h2:file:./data/kasir-dev`, user `sa`, password kosong)

Profil prod (PostgreSQL):

```bash
java -jar target/kasir-umkm-1.0.0.jar --spring.profiles.active=prod
```

Zona waktu server: **Asia/Makassar (WITA)**. Semua waktu memakai bean `java.time.Clock`.
Folder kerja backend adalah `backend/`, sehingga database H2 dev dibuat di `backend/data/kasir-dev`.

## Akun seed (hanya profil dev)

Seed dijalankan saat database masih kosong (`app.seed.enabled=true` hanya di `application-dev.yml`).

| Peran | Username | Password |
|-------|----------|----------|
| PEMILIK | `pemilik` | `pemilik123` |
| KASIR | `kasir` | `kasir123` |
| PELANGGAN | `pelanggan` | `pelanggan123` |

Produk seed: `KOPI-001` Kopi 15.000 (stok 100), `ROTI-001` Roti 8.000 (stok 100),
`TEH-001` Teh Botol 5.000 (stok 150), `NASI-001` Nasi Goreng 20.000 (stok 50),
`ESKOPI-001` Es Kopi Susu 18.000 (stok 80).

Promo seed: `HEMAT10` (10%, minimal belanja 50.000, kuota 100) dan `HEMAT50`
(50%, minimal belanja 600.000, kuota 10 - untuk menguji batas diskon Rp50.000).
Kedua promo berlaku dari hari ini -30 hari sampai hari ini +365 hari.

Untuk mengulang seed dari awal: hentikan aplikasi, hapus folder `backend/data/`, lalu jalankan ulang.

## Variabel lingkungan

Salin `.env.example` menjadi `.env` (tidak di-commit) atau set langsung di environment.

| Variabel | Wajib | Keterangan |
|----------|-------|------------|
| `JWT_SECRET` | Profil prod | Secret JWT minimal 32 byte. Di profil dev ada nilai default. |
| `DB_URL` | Profil prod | URL JDBC PostgreSQL, mis. `jdbc:postgresql://localhost:5432/kasir_umkm` |
| `DB_USERNAME` | Profil prod | Username PostgreSQL |
| `DB_PASSWORD` | Profil prod | Password PostgreSQL |
| `FIREBASE_CREDENTIALS_PATH` | Opsional | Path file service account Firebase di luar repositori. Bila kosong atau file tidak ada, aplikasi memakai `NoOpFirebaseClient` yang hanya mencatat notifikasi ke log. |
| `SERVER_PORT` | Opsional | Port HTTP (default 8080). |
| `CORS_ALLOWED_ORIGINS` | Opsional | Origin frontend yang diizinkan, pisahkan dengan koma. Default `http://localhost:5173`. |
| `UPLOAD_DIR` | Opsional | Folder penyimpanan foto produk. Default `./uploads` (relatif terhadap folder kerja backend). Folder ini diabaikan Git. |

Jangan menaruh file kredensial di repositori.

## Daftar endpoint

Format JSON. Tanpa token = 401, peran tidak berhak = 403.
Format error seragam: `{"status":400,"kode":"STOK_TIDAK_CUKUP","pesan":"STOK TIDAK CUKUP","waktu":"..."}`.

### Endpoint SRS

| Method | Path | Akses | Keterangan |
|--------|------|-------|------------|
| POST | `/api/auth/register` | Publik | Daftar pelanggan (username unik, password >= 8, peran PELANGGAN) |
| POST | `/api/auth/login` | Publik | Login, mengembalikan `token`, `tipeToken`, `userId`, `username`, `nama`, `peran` |
| GET | `/api/produk` | Semua peran | Pelanggan/kasir: produk aktif; pemilik: semua produk |
| POST | `/api/produk` | PEMILIK | Tambah produk |
| PUT | `/api/produk/{id}` | PEMILIK | Ubah produk (termasuk `aktif` untuk mengaktifkan kembali) |
| DELETE | `/api/produk/{id}` | PEMILIK | Nonaktifkan produk (soft delete) |
| GET | `/api/promo` | PEMILIK | Daftar promo |
| POST | `/api/promo` | PEMILIK | Tambah promo |
| PUT | `/api/promo/{id}` | PEMILIK | Ubah promo (kuota terpakai tidak diubah) |
| GET | `/api/pemilik/kasir` | PEMILIK | Daftar akun kasir |
| POST | `/api/pemilik/kasir` | PEMILIK | Buat akun kasir |
| PUT | `/api/pemilik/kasir/{id}/aktif` | PEMILIK | Aktifkan/nonaktifkan akun kasir |
| POST | `/api/pesanan` | PELANGGAN | Buat pesanan (atomik) |
| GET | `/api/pesanan/saya` | PELANGGAN | Daftar pesanan milik sendiri |
| POST | `/api/pesanan/{id}/batal` | PELANGGAN | Batalkan pesanan sendiri (hanya MENUNGGU_BAYAR) |
| GET | `/api/pesanan/{id}/struk` | PELANGGAN pemilik, KASIR | Struk pesanan |
| GET | `/api/kasir/pesanan?status=&tanggal=` | KASIR | Daftar pesanan |
| GET | `/api/kasir/pesanan/{kodePesanan}` | KASIR | Detail pesanan berdasarkan kode, mis. `ORD-20261219-A1B2C3` |
| POST | `/api/kasir/pesanan/{id}/bayar` | KASIR | Bayar (TUNAI/QRIS) |
| POST | `/api/kasir/pesanan/{id}/batal` | KASIR | Void pesanan (hanya MENUNGGU_BAYAR) |
| PUT | `/api/pengguna/fcm-token` | Semua peran | Simpan token FCM |
| GET | `/api/laporan/harian?tanggal=yyyy-MM-dd` | PEMILIK | Laporan pesanan SELESAI yang dibayar pada tanggal tersebut |

### Tambahan di luar SRS

| Method | Path | Akses | Keterangan |
|--------|------|-------|------------|
| GET | `/api/pengguna/saya` | Semua peran | Profil. Untuk pelanggan juga `totalPoin`, `tier`, `pengali`, `tierBerikutnya`, `poinMenujuTierBerikutnya`. Selalu memuat `waktuServer`. |
| GET | `/api/produk?q=` | Semua peran | Cari nama atau kode (opsional, tidak peka huruf besar/kecil). Aturan aktif/nonaktif per peran tetap. |
| PATCH | `/api/produk/{id}/stok` | PEMILIK | Set stok baru (`{"stok": 25}`, minimal 0). |
| POST | `/api/pesanan/pratinjau` | PELANGGAN | Body sama dengan buat pesanan. Menjalankan validasi keranjang, `hitungTotal`, dan `validasiPromo` yang sama **tanpa** menyimpan pesanan, memotong stok, atau menambah kuota promo. Respons: `subtotal` (setelah diskon grosir), `diskonGrosir`, `diskonPromo`, `pajak`, `total`. |
| GET | `/api/pesanan/{id}` | PELANGGAN pemilik, KASIR | Detail pesanan dengan item, status, waktu, dan pembayaran bila ada. |
| GET | `/api/kasir/pesanan?status=&tanggal=` | KASIR | `status` default `MENUNGGU_BAYAR`. `tanggal` opsional (yyyy-MM-dd, WITA): untuk SELESAI memakai tanggal `waktuBayar`; untuk status lain memakai tanggal `waktuDibuat`. |
| GET | `/api/laporan/rentang?dari=&sampai=` | PEMILIK | Per tanggal inklusif (maksimal 31 hari): jumlah pesanan SELESAI dan total pendapatan. Respons `{dari, sampai, jumlahPesananSelesai, totalPendapatan, hari:[{tanggal, jumlahPesananSelesai, totalPendapatan}]}`. |
| GET | `/api/laporan/ringkasan` | PEMILIK | `tanggal`, `jumlahPesananSelesai` dan `totalPendapatan` hari ini, `produkTerlaris` (5 produk terlaris hari ini), `stokMenipis` (produk aktif dengan stok < `STOK_MENIPIS_AMBANG` = 5). |
| POST | `/api/produk/{id}/foto` | PEMILIK | Unggah foto produk (`multipart/form-data`, part `file`). Hanya JPEG, PNG, atau WebP (tipe konten dan ekstensi diperiksa); maksimal 2 MB. Nama berkas di server acak (UUID). Foto lama dihapus bila ada. Respons: produk yang diperbarui dengan `fotoUrl` (mis. `/uploads/produk/<uuid>.jpg`). Error: `FORMAT FOTO TIDAK VALID` (400), `UKURAN FOTO MELEBIHI BATAS` (400), `PRODUK TIDAK DITEMUKAN` (404). |
| DELETE | `/api/produk/{id}/foto` | PEMILIK | Hapus berkas foto dan kosongkan `fotoUrl`. Respons: produk yang diperbarui. |
| GET | `/uploads/**` | Publik | Berkas statis dari `app.upload-dir` (foto produk). Tidak memerlukan token. |
| GET | `/api/kasir/riwayat?status=&dari=&sampai=&q=&page=0&size=20` | KASIR | Riwayat pesanan SELESAI/DIBATALKAN (kosong = keduanya; `MENUNGGU_BAYAR` ditolak 400 `STATUS TIDAK VALID`). `dari`/`sampai` opsional (yyyy-MM-dd, WITA, inklusif) berdasarkan `waktuDibuat`; `q` mencari sebagian kode pesanan; urut `waktuDibuat` menurun; `size` maksimal 100. Respons: `{content:[{id, kodePesanan, namaPelanggan, status, total, metodeBayar, waktuDibuat, waktuBayar}], page, size, totalElements, totalPages}`. `dari` > `sampai` menghasilkan 400 `RENTANG TANGGAL TIDAK VALID`. |

CORS: origin dari `app.cors.allowed-origins` (default `http://localhost:5173`), method
GET/POST/PUT/PATCH/DELETE/OPTIONS, header `Authorization` dan `Content-Type`.

## Perbedaan deskripsi prompt dan kode backend

- `GET /api/auth/login` sebelumnya sudah mengembalikan `token`, `username`, `nama`, `peran` (ditambah `tipeToken`, `userId`), jadi tidak dibuat ulang.
- `GET /api/promo` dan `GET /api/pemilik/kasir` sudah ada sebelumnya, jadi tidak dibuat ulang.
- Field batas waktu pada respons pesanan sebelumnya bernama `batasBayar`. Sesuai permintaan prompt, field diganti menjadi `waktuBatasBayar`, dan respons pesanan kini memuat `waktuServer` (WITA). Perubahan ini juga diterapkan pada `StrukResponse` (`waktuBatasBayar`, `waktuServer`).
- `GET /api/kasir/pesanan` sebelumnya tanpa parameter `status` mengembalikan semua pesanan. Sekarang default `status` adalah `MENUNGGU_BAYAR` sesuai prompt.
- `ProdukResponse` dan `PromoResponse` mengikuti nama field yang sudah ada (`kode`, `nama`, `harga`, `stok`, `aktif`; `persen`, `minimalBelanja`, `kuota`, `kuotaTerpakai`, `tanggalMulai`, `tanggalAkhir`).
- Model `Pesanan` tidak punya kolom waktu pembatalan. Filter `tanggal` untuk pesanan DIBATALKAN memakai `waktuDibuat`, sedangkan SELESAI memakai `waktuBayar`.
- `DELETE /api/produk/{id}` adalah soft delete (menonaktifkan). Mengaktifkan kembali memakai `PUT /api/produk/{id}` dengan `aktif: true`.
- `POST /api/pesanan/pratinjau` mengembalikan `diskonGrosir` (total potongan grosir) dan `diskonPromo` secara terpisah; `subtotal` adalah subtotal setelah diskon grosir.
- `GET /api/laporan/ringkasan`: `produkTerlaris` dihitung dari penjualan hari ini; `stokMenipis` hanya produk aktif.
- Endpoint `laporan/rentang` dengan rentang lebih dari 31 hari atau `sampai` sebelum `dari` mengembalikan 400 `RENTANG_TANGGAL_TIDAK_VALID` ("RENTANG TANGGAL TIDAK VALID"). Kode ini ditambahkan di `AturanBisnis`, bersama `STOK_MENIPIS_AMBANG`, `MAKS_HARI_LAPORAN_RENTANG`, dan `JUMLAH_PRODUK_TERLARIS`.
- Password di-hash BCrypt; token JWT HS256 memuat `sub` (username), `uid`, `nama`, `peran`.

## Aturan bisnis

Semua angka dan kode error terpusat di `com.umkm.kasir.AturanBisnis`.

- Baris item per pesanan 1-10, produk tidak boleh duplikat, jumlah per item 1-10.
- Diskon grosir: jumlah >= 5, potongan 5% dari subtotal baris, dibulatkan ke bawah.
- Diskon promo: `min(floor(subtotal x persen / 100), 50.000)`. Minimal belanja dibandingkan
  dengan subtotal setelah diskon grosir.
- Pajak: `(subtotal - diskonPromo + 5) / 10` (10% dibulatkan setengah ke atas).
- Batas bayar 30 menit sejak pesanan dibuat (tepat 30:00 masih diterima). Pesanan kedaluwarsa
  dibatalkan otomatis oleh scheduler tiap 1 menit dan juga dicek saat pembayaran dicoba.
- Poin: `floor(total / 10.000) x pengali tier + (total >= 200.000 ? 5 : 0)`.
  Tier dari total poin sebelum transaksi: BASIC 0-99 (x1), SILVER 100-499 (x2), GOLD >= 500 (x3).
- Pembayaran: TUNAI nominal > 0 dan >= total; QRIS nominal harus sama persis dengan total.
  Anti klik ganda: pessimistic lock pada baris Pesanan + unique constraint `pesananId` di Pembayaran.
- Laporan harian: hanya pesanan SELESAI (dihitung dari `waktuBayar` pada tanggal tersebut, WITA).
  `totalPendapatan` = jumlah `total` pesanan; `rincian[].totalPenjualan` = jumlah `subtotalBaris`
  per produk (setelah diskon grosir, sebelum promo dan pajak).

### Contoh perhitungan (seed dev)

Kopi 15.000 x 5 + Roti 8.000 x 2 dengan promo `HEMAT10` (10%, minimal 50.000):

| Komponen | Nilai |
|----------|-------|
| Kopi (75.000 - 3.750) | 71.250 |
| Roti | 16.000 |
| Subtotal | 87.250 |
| Diskon promo (10%) | 8.725 |
| Dasar pajak | 78.525 |
| Pajak | 7.853 |
| Total | 86.378 |
| Poin (tier BASIC) | +8 |

Pratinjau API: `POST /api/pesanan/pratinjau` dengan body di atas menghasilkan
`{"subtotal":87250,"diskonGrosir":3750,"diskonPromo":8725,"pajak":7853,"total":86378}`.

Subtotal 600.000 dengan promo 10%: diskon hitungan 60.000 dibatasi menjadi 50.000.
Untuk mencoba batas ini: tambah produk dengan harga 100.000 (mis. kode `PREMIUM-001`) sebagai
pemilik, lalu pesan 10 buah dengan kode promo `HEMAT50`. Hasilnya subtotal 950.000
(1.000.000 - diskon grosir 50.000), diskon promo 50.000 (dibatasi), pajak 90.000, total 990.000.

## Notifikasi FCM

- Pesanan dibuat -> pelanggan: `Pesanan #KODE dibuat. Bayar di kasir sebelum HH:MM.` dan
  semua kasir aktif: `Pesanan baru #KODE menunggu pembayaran.`
- Pesanan selesai -> pelanggan: `Pesanan #KODE selesai. Poin +N.`
- Pesanan dibatalkan (pelanggan, kasir, atau kedaluwarsa) -> pelanggan:
  `Pesanan #KODE dibatalkan.` dan semua kasir aktif:
  `Pesanan #KODE dibatalkan, tidak perlu diproses.`
- Pemilik tidak menerima notifikasi. Maksimal satu notifikasi per penerima per peristiwa.
- Pengiriman berjalan asinkron setelah commit (`@TransactionalEventListener(AFTER_COMMIT)` + `@Async`).
  Kegagalan pengiriman hanya dicatat di log dan tidak membatalkan pesanan.
- Tanpa kredensial Firebase, notifikasi dicatat oleh `NoOpFirebaseClient`.
- Frontend mengimplementasikan FCM: registrasi token saat login, listener pesan foreground (toast), dan service worker untuk notifikasi background.

## Struktur paket

```
com.umkm.kasir
├── AturanBisnis                konstanta angka, kode error, template notifikasi
├── config                      SecurityConfig, JwtFilter, JwtService, UserPrincipal, ClockConfig,
│                               FirebaseConfig, SchedulerConfig, OpenApiConfig, DataSeeder
├── controller                  Auth, Produk, Promo, PemilikKasir, Pengguna, Pesanan, Kasir, Laporan
├── dto/request & dto/response  DTO terpisah dari entity
├── event                       event domain pesanan (dikirim setelah commit)
├── exception                   BusinessException, GlobalExceptionHandler
├── model                       User, Pelanggan, Produk, Pesanan, DetailPesanan, Promo, Pembayaran
├── notifikasi                  FirebaseClient, FirebaseClientImpl, NoOpFirebaseClient, NotifikasiListener
├── repository                  satu repository per model
└── service                     PerhitunganService, StokService, PromoService, PembayaranService,
                                PoinService, NotifikasiService, PesananService, AuthService,
                                ProdukService, AkunKasirService, LaporanService
```

Method inti (nama persis, percabangan di dalam method, mudah diuji):

- `PerhitunganService.hitungTotal(List<Baris>, int persenPromo)` - fungsi murni.
- `StokService.validasiKeranjang(List<ItemPesananRequest>)`.
- `PromoService.validasiPromo(String kode, long subtotal)`.
- `PembayaranService.prosesPembayaran(Long pesananId, Long kasirId, String metode, Long nominalDiterima)`.
- `PoinService.hitungPoin(long total, long totalPoinSebelumnya)` - fungsi murni.
- `NotifikasiService.tentukanNotifikasi(...)` - fungsi murni.

Semua dependensi waktu lewat bean `Clock`; semua pengiriman notifikasi lewat interface `FirebaseClient`.
