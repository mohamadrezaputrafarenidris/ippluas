package com.umkm.kasir;

/**
 * Pusat semua konstanta angka, kode kesalahan, dan pesan kesalahan.
 * Tidak boleh ada angka aturan bisnis atau teks pesan kesalahan yang ditulis langsung di service.
 */
public final class AturanBisnis {

    private AturanBisnis() {
    }

    // ---------------------------------------------------------------------
    // Batas dan angka aturan bisnis
    // ---------------------------------------------------------------------

    /** Jumlah baris item minimal per pesanan (harus ada minimal 1 baris). */
    public static final int MIN_BARIS_ITEM = 1;
    /** Jumlah baris item maksimal per pesanan. */
    public static final int MAKS_BARIS_ITEM = 10;
    /** Jumlah per item minimal. */
    public static final int MIN_JUMLAH_ITEM = 1;
    /** Jumlah per item maksimal. */
    public static final int MAKS_JUMLAH_ITEM = 10;
    /** Jumlah item yang mulai mendapat diskon grosir. */
    public static final int MIN_JUMLAH_GROSIR = 5;
    /** Persen diskon grosir. */
    public static final int PERSEN_DISKON_GROSIR = 5;
    /** Persen pajak. */
    public static final int PERSEN_PAJAK = 10;
    /** Pembagi untuk menghitung pajak: pajak = (dasar + 5) / 10, yaitu 10% dibulatkan setengah ke atas. */
    public static final int PEMBAGI_PAJAK = 10;
    /** Pembulat pajak untuk pembulatan setengah ke atas. */
    public static final long PEMBULAT_PAJAK = 5;
    /** Batas maksimal diskon promo dalam rupiah. */
    public static final long MAKS_DISKON_PROMO = 50_000L;
    /** Batas waktu pembayaran dalam menit sejak pesanan dibuat. */
    public static final int BATAS_WAKTU_BAYAR_MENIT = 30;
    /** Pembagi poin dasar. */
    public static final long PEMBAGI_POIN = 10_000L;
    /** Total bayar minimal untuk mendapat bonus poin. */
    public static final long MIN_TOTAL_BONUS_POIN = 200_000L;
    /** Bonus poin untuk belanja besar. */
    public static final long BONUS_POIN = 5L;
    /** Total poin minimal untuk tier SILVER. */
    public static final long BATAS_POIN_SILVER = 100L;
    /** Total poin minimal untuk tier GOLD. */
    public static final long BATAS_POIN_GOLD = 500L;
    /** Pengali poin tier BASIC. */
    public static final int PENGALI_TIER_BASIC = 1;
    /** Pengali poin tier SILVER. */
    public static final int PENGALI_TIER_SILVER = 2;
    /** Pengali poin tier GOLD. */
    public static final int PENGALI_TIER_GOLD = 3;
    /** Panjang minimal password. */
    public static final int MIN_PANJANG_PASSWORD = 8;
    /** Ambang stok menipis untuk ringkasan pemilik: produk aktif dengan stok di bawah nilai ini. */
    public static final int STOK_MENIPIS_AMBANG = 5;
    /** Jumlah maksimal hari (inklusif) untuk laporan rentang. */
    public static final long MAKS_HARI_LAPORAN_RENTANG = 31L;
    /** Jumlah produk terlaris untuk ringkasan pemilik. */
    public static final int JUMLAH_PRODUK_TERLARIS = 5;
    /** Ukuran maksimal foto produk dalam byte (2 MB). */
    public static final long MAKS_UKURAN_FOTO_BYTE = 2L * 1024L * 1024L;
    /** Ukuran halaman bawaan riwayat kasir. */
    public static final int UKURAN_HALAMAN_RIWAYAT_BAWAAN = 20;
    /** Ukuran halaman maksimal riwayat kasir. */
    public static final int UKURAN_HALAMAN_RIWAYAT_MAKS = 100;
    /** Zona waktu server. */
    public static final String ZONA_WAKTU = "Asia/Makassar";
    /** Panjang kode pesanan acak setelah prefix tanggal. */
    public static final int PANJANG_KODE_ACAK = 6;
    /** Prefix kode pesanan. */
    public static final String PREFIX_KODE_PESANAN = "ORD-";
    /** Karakter yang dipakai untuk kode pesanan acak (huruf besar dan angka). */
    public static final String KARAKTER_KODE_PESANAN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    /** Batas percobaan membuat kode pesanan unik. */
    public static final int MAKS_PERCOBAAN_KODE_PESANAN = 50;
    /** Format jam untuk notifikasi batas waktu bayar. */
    public static final String FORMAT_JAM = "HH:mm";
    /** Format tanggal untuk kode pesanan. */
    public static final String FORMAT_TANGGAL_KODE = "yyyyMMdd";
    /** Prefix role untuk Spring Security. */
    public static final String PREFIX_ROLE = "ROLE_";
    /** Panjang minimal secret JWT dalam byte. */
    public static final int MIN_PANJANG_SECRET_JWT = 32;
    /** Nilai tipe token. */
    public static final String TIPE_TOKEN = "Bearer";
    /** Prefix header Authorization. */
    public static final String PREFIX_AUTHORIZATION = "Bearer ";
    /** Nama header Authorization. */
    public static final String HEADER_AUTHORIZATION = "Authorization";

    // ---------------------------------------------------------------------
    // Kode kesalahan (pesan = kode dengan garis bawah diganti spasi)
    // ---------------------------------------------------------------------

    public static final String KODE_KERANJANG_KOSONG = "KERANJANG_KOSONG";
    public static final String KODE_JUMLAH_ITEM_MELEBIHI_BATAS = "JUMLAH_ITEM_MELEBIHI_BATAS";
    public static final String KODE_PRODUK_DUPLIKAT = "PRODUK_DUPLIKAT";
    public static final String KODE_PRODUK_TIDAK_TERSEDIA = "PRODUK_TIDAK_TERSEDIA";
    public static final String KODE_JUMLAH_TIDAK_VALID = "JUMLAH_TIDAK_VALID";
    public static final String KODE_STOK_TIDAK_CUKUP = "STOK_TIDAK_CUKUP";

    public static final String KODE_PROMO_TIDAK_DITEMUKAN = "PROMO_TIDAK_DITEMUKAN";
    public static final String KODE_PROMO_TIDAK_AKTIF = "PROMO_TIDAK_AKTIF";
    public static final String KODE_PROMO_KEDALUWARSA = "PROMO_KEDALUWARSA";
    public static final String KODE_MINIMAL_BELANJA_TIDAK_TERPENUHI = "MINIMAL_BELANJA_TIDAK_TERPENUHI";
    public static final String KODE_KUOTA_PROMO_HABIS = "KUOTA_PROMO_HABIS";

    public static final String KODE_PESANAN_TIDAK_DAPAT_DIBAYAR = "PESANAN_TIDAK_DAPAT_DIBAYAR";
    public static final String KODE_PESANAN_TIDAK_DAPAT_DIBATALKAN = "PESANAN_TIDAK_DAPAT_DIBATALKAN";
    public static final String KODE_METODE_TIDAK_VALID = "METODE_TIDAK_VALID";
    public static final String KODE_NOMINAL_TIDAK_VALID = "NOMINAL_TIDAK_VALID";
    public static final String KODE_NOMINAL_KURANG = "NOMINAL_KURANG";
    public static final String KODE_NOMINAL_QRIS_HARUS_PAS = "NOMINAL_QRIS_HARUS_PAS";

    public static final String KODE_PESANAN_TIDAK_DITEMUKAN = "PESANAN_TIDAK_DITEMUKAN";
    public static final String KODE_PRODUK_TIDAK_DITEMUKAN = "PRODUK_TIDAK_DITEMUKAN";
    public static final String KODE_PENGGUNA_TIDAK_DITEMUKAN = "PENGGUNA_TIDAK_DITEMUKAN";
    public static final String KODE_PELANGGAN_TIDAK_DITEMUKAN = "PELANGGAN_TIDAK_DITEMUKAN";
    public static final String KODE_USERNAME_SUDAH_DIPAKAI = "USERNAME_SUDAH_DIPAKAI";
    public static final String KODE_KODE_PRODUK_SUDAH_DIPAKAI = "KODE_PRODUK_SUDAH_DIPAKAI";
    public static final String KODE_KODE_PROMO_SUDAH_DIPAKAI = "KODE_PROMO_SUDAH_DIPAKAI";
    public static final String KODE_PASSWORD_TERLALU_PENDEK = "PASSWORD_TERLALU_PENDEK";
    public static final String KODE_USERNAME_ATAU_PASSWORD_SALAH = "USERNAME_ATAU_PASSWORD_SALAH";
    public static final String KODE_TOKEN_FCM_KOSONG = "TOKEN_FCM_KOSONG";
    public static final String KODE_AKUN_TIDAK_AKTIF = "AKUN_TIDAK_AKTIF";
    public static final String KODE_AKSES_DITOLAK = "AKSES_DITOLAK";
    public static final String KODE_TANPA_TOKEN = "TANPA_TOKEN";
    public static final String KODE_TOKEN_TIDAK_VALID = "TOKEN_TIDAK_VALID";
    public static final String KODE_STATUS_TIDAK_VALID = "STATUS_TIDAK_VALID";
    public static final String KODE_TANGGAL_TIDAK_VALID = "TANGGAL_TIDAK_VALID";
    public static final String KODE_RENTANG_TANGGAL_TIDAK_VALID = "RENTANG_TANGGAL_TIDAK_VALID";
    public static final String KODE_BUKAN_AKUN_KASIR = "BUKAN_AKUN_KASIR";
    public static final String KODE_FORMAT_FOTO_TIDAK_VALID = "FORMAT_FOTO_TIDAK_VALID";
    public static final String KODE_UKURAN_FOTO_MELEBIHI_BATAS = "UKURAN_FOTO_MELEBIHI_BATAS";
    public static final String KODE_VALIDASI_GAGAL = "VALIDASI_GAGAL";
    public static final String KODE_FORMAT_TIDAK_VALID = "FORMAT_TIDAK_VALID";
    public static final String KODE_PARAMETER_TIDAK_VALID = "PARAMETER_TIDAK_VALID";
    public static final String KODE_DATA_BENTROK = "DATA_BENTROK";
    public static final String KODE_ENDPOINT_TIDAK_DITEMUKAN = "ENDPOINT_TIDAK_DITEMUKAN";
    public static final String KODE_KESALAHAN_SERVER = "KESALAHAN_SERVER";

    // ---------------------------------------------------------------------
    // Template pesan notifikasi FCM
    // ---------------------------------------------------------------------

    public static final String NOTIF_JUDUL = "RM SIDU";
    public static final String NOTIF_PESANAN_DIBUAT_PELANGGAN = "Pesanan #%s dibuat. Bayar di kasir sebelum %s.";
    public static final String NOTIF_PESANAN_DIBUAT_KASIR = "Pesanan baru #%s menunggu pembayaran.";
    public static final String NOTIF_PESANAN_SELESAI_PELANGGAN = "Pesanan #%s selesai. Poin +%d.";
    public static final String NOTIF_PESANAN_DIBATALKAN_PELANGGAN = "Pesanan #%s dibatalkan.";
    public static final String NOTIF_PESANAN_DIBATALKAN_KASIR = "Pesanan #%s dibatalkan, tidak perlu diproses.";

    /**
     * Mengubah kode kesalahan menjadi pesan baku: garis bawah diganti spasi.
     * Contoh: STOK_TIDAK_CUKUP menjadi "STOK TIDAK CUKUP".
     */
    public static String pesanDariKode(String kode) {
        if (kode == null) {
            return "";
        }
        return kode.replace('_', ' ');
    }
}
