# Frontend - Sistem Kasir UMKM

Web React + TypeScript (Vite, Tailwind CSS v4, shadcn/ui, Axios, React Router, TanStack Query,
react-hook-form + zod, Recharts, lucide-react, sonner). Semua teks antarmuka berbahasa Indonesia.

## Menjalankan

Prasyarat: Node.js 20+ dan npm. Backend harus berjalan di http://localhost:8080 (lihat `../backend/README.md`).

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check TypeScript + build produksi ke dist/
npm run preview  # pratinjau hasil build
```

Proxy dev Vite: `/api` -> `http://localhost:8080` (lihat `vite.config.ts`).
URL dasar API dapat diubah lewat `VITE_API_BASE_URL` (salin `.env.example` menjadi `.env`).
Kosongkan nilainya bila memakai proxy dev.

## Akun seed (backend profil dev)

| Peran | Username | Password | Halaman awal |
|-------|----------|----------|--------------|
| Pemilik | `pemilik` | `pemilik123` | `/pemilik` |
| Kasir | `kasir` | `kasir123` | `/kasir` |
| Pelanggan | `pelanggan` | `pelanggan123` | `/pelanggan` |

## Rute

Publik: `/login`, `/register`, `/akses-ditolak`.

Pelanggan (`/pelanggan/...`): dashboard, katalog, keranjang, checkout, riwayat, poin.
Kasir (`/kasir/...`): dashboard, pesanan masuk, detail pesanan (bayar, void).
Pemilik (`/pemilik/...`): dashboard (statistik + grafik 7/30 hari), produk, promo, akun kasir, laporan harian.
Bersama: `/struk/:id` (pelanggan pemilik pesanan dan kasir) dengan tombol Cetak.

## Catatan perilaku

- Backend adalah satu-satunya sumber perhitungan. Frontend tidak menghitung subtotal, diskon grosir,
  diskon promo, pajak, total, kembalian resmi, atau poin. Pratinjau keranjang dan checkout memakai
  `POST /api/pesanan/pratinjau`. Kembalian pada form TUNAI hanya bantuan visual (nominal - total);
  hasil resmi diambil dari respons pembayaran.
- Rupiah diformat dengan `Intl.NumberFormat("id-ID")` menjadi `Rp86.378`.
- Pesan error API ditampilkan apa adanya (huruf kapital, mis. `STOK TIDAK CUKUP`).
- Semua waktu memakai WITA dari server. Hitung mundur 30 menit memakai selisih
  (`waktuBatasBayar - waktuServer`) saat data diterima, bukan jam perangkat.
- Token JWT disimpan di `localStorage` (kunci `kasir-umkm-sesi`) dan dipasang lewat interceptor Axios.
  Respons 401 menghapus sesi dan mengarahkan ke `/login`; 403 (di luar endpoint auth) ke `/akses-ditolak`.
- Keranjang disimpan di state aplikasi (React context), bukan di server dan bukan di localStorage.
- Polling 10 detik (hanya saat tab aktif) dipakai di halaman kasir dan status pesanan pelanggan.
- Tema: Neutral Deep Navy (`#1E293B`), background `#F8FAFC`, kartu putih, Inter, tanpa gradien,
  tanpa emoji, tanpa efek kaca. Warna status: hijau SELESAI, amber MENUNGGU_BAYAR, merah DIBATALKAN.
  Token warna ada di `src/index.css` (variabel CSS tema shadcn/ui).
- Cetak struk memakai `window.print()` dan CSS `@media print` yang hanya mencetak `#area-struk`.
- Tidak ada data dummy, mock, atau file test.

## Struktur kode

```
src/
├── api/            klien Axios (client.ts) dan fungsi per modul (auth, produk, promo, kasir, pesanan, laporan)
├── components/
│   ├── ui/         komponen shadcn/ui (button, input, select, dialog, alert-dialog, table, badge, card,
│   │               tabs, dropdown-menu, sheet, skeleton, sonner, textarea, separator, tooltip, label)
│   ├── common/     PageHeader, StatusBadge, HitungMundur, PenandaWaktu, ConfirmDialog, State, DataView
│   ├── layout/     NavigasiAtas, LayoutPelanggan, LayoutKasir, LayoutPemilik, LayoutPemilikApp
│   └── ProtectedRoute.tsx
├── context/        AuthContext, KeranjangContext
├── hooks/          useCountdown, useDebounce, useDokumenTitle
├── lib/            format.ts (rupiah, tanggal WITA, hitung mundur), error.ts
├── pages/
│   ├── pelanggan/  DashboardPelanggan, KatalogPage, KeranjangPage, CheckoutPage, RiwayatPage, PoinPage
│   ├── kasir/      DashboardKasir, PesananMasukPage, DetailPesananKasirPage
│   ├── pemilik/    DashboardPemilik, ProdukPage, PromoPage, AkunKasirPage, LaporanHarianPage
│   ├── LoginPage, RegisterPage, AksesDitolakPage, StrukPage
├── types/          tipe DTO sesuai backend
├── App.tsx         provider, router, rute per peran
└── index.css       token tema (Neutral Deep Navy), font Inter, CSS cetak struk
```

## Panduan alur uji manual

Pastikan backend dan frontend berjalan, lalu buka http://localhost:5173.

1. **Daftar**: buka `/register`, isi nama, username, password (minimal 8) dan konfirmasi. Setelah berhasil
   diarahkan ke `/login` dan muncul toast "Pendaftaran berhasil. Silakan masuk.".
2. **Login pelanggan**: masuk dengan `pelanggan` / `pelanggan123`. Diarahkan ke `/pelanggan`.
   Dashboard menampilkan sapaan, total poin, tier, dan pesanan terbaru.
3. **Katalog**: buka Katalog, cari "Kopi", coba filter harga/urutan. Tambahkan Kopi jumlah 5
   (tekan + empat kali) lalu Tambah; tambahkan Roti jumlah 2 lalu Tambah. Ikon keranjang di bilah atas
   menunjukkan jumlah unit.
4. **Keranjang**: buka Keranjang, isi kode promo `HEMAT10`, tekan **Hitung**. Rincian dari server:
   Subtotal Rp87.250, Diskon grosir -Rp3.750, Diskon promo -Rp8.725, Pajak Rp7.853, Total **Rp86.378**.
   Coba kode promo salah (mis. `SALAH`) lalu Hitung: pesan baku API `PROMO TIDAK DITEMUKAN` tampil apa adanya.
5. **Checkout**: tekan Lanjut ke Checkout, periksa rincian, lalu **Buat Pesanan**. Halaman sukses
   menampilkan kode pesanan (mis. `ORD-20261219-XXXXXX`), total Rp86.378, dan batas waktu bayar + hitung mundur.
6. **Kasir melihat pesanan**: keluar lalu login `kasir` / `kasir123`. Dashboard menampilkan jumlah pesanan
   menunggu dan selesai hari ini. Buka Pesanan Masuk (polling 10 detik), cari kode pesanan, tekan Proses.
7. **Pembayaran TUNAI**: di halaman detail isi Nominal Diterima `100000`. Bantuan kembalian menunjukkan
   Rp13.622. Tekan **Bayar Rp86.378**. Hasil resmi: "Pembayaran berhasil (TUNAI). Kembalian resmi Rp13.622."
   Status berubah menjadi Selesai dan tombol **Cetak Struk** muncul. Tekan Bayar dua kali cepat: tombol
   nonaktif saat proses, dan backend menolak pembayaran ganda (409 `PESANAN TIDAK DAPAT DIBAYAR`).
8. **QRIS**: ulangi dengan pesanan baru, pilih tab QRIS. Nominal otomatis sama dengan total. Ubah nominal
   tidak bisa (read-only). Bayar berhasil dengan kembalian Rp0.
9. **Struk dan cetak**: buka Lihat Struk / Cetak Struk (`/struk/:id`). Struk memuat kode pesanan, item,
   subtotal, diskon, pajak, total, metode bayar, nominal, kembalian, waktu, dan nama kasir. Tombol **Cetak**
   memanggil `window.print()`; hanya area struk yang tercetak.
10. **Void**: pada pesanan lain berstatus Menunggu Bayar, tekan **Batalkan Pesanan (Void)**, konfirmasi.
    Status menjadi Dibatalkan dan stok/kuota promo dikembalikan.
11. **Pelanggan melihat hasil**: login lagi sebagai `pelanggan`. Di Riwayat, pesanan berstatus Selesai
    (filter status tersedia), tombol Detail dan Struk berfungsi. Di halaman Poin, total poin bertambah
    sebanyak 8 (contoh: 0 menjadi 8) dan informasi tier serta poin menuju tier berikutnya tampil.
12. **Pembatalan pelanggan**: buat pesanan baru, lalu di Riwayat tekan **Batalkan** pada pesanan
    Menunggu Bayar dan konfirmasi. Status menjadi Dibatalkan.
13. **Kedaluwarsa 30 menit**: pesanan yang lewat 30 menit dibatalkan otomatis oleh scheduler backend
    (atau saat kasir mencoba membayar). Di UI tampil sebagai Dibatalkan; hitung mundur menunjukkan
    "Waktu habis". Untuk uji cepat tanpa menunggu, jalankan backend dengan
    `--app.scheduler.kedaluwarsa-ms=5000` dan ubah `waktu_dibuat` di H2, atau tunggu 30 menit.
14. **Pemilik**: login `pemilik` / `pemilik123`. Dashboard menampilkan pendapatan dan jumlah pesanan selesai
    hari ini (contoh setelah langkah 7: Rp86.378, 1 pesanan), 5 produk terlaris, stok menipis, dan grafik
    7/30 hari (tombol 7 Hari / 30 Hari).
    - Produk: tambah/ubah produk, ubah stok langsung dari tabel (ikon pensil), nonaktifkan/aktifkan.
    - Promo: tambah/ubah promo, aktif/nonaktif, lihat kuota terpakai dan periode.
    - Akun Kasir: tambah akun, aktif/nonaktif (akun nonaktif tidak bisa login).
    - Laporan Harian: pilih tanggal, lihat jumlah pesanan selesai, total pendapatan, rincian per produk.
15. **Akses lintas peran**: saat login sebagai pelanggan, buka `/pemilik` atau `/kasir`. Anda diarahkan
    kembali ke `/pelanggan`. Tanpa token, semua rute terlindungi mengarah ke `/login`.

Contoh alur yang sama bisa diuji lewat Swagger UI backend di http://localhost:8080/swagger-ui.html.
