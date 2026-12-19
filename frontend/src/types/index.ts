export type Peran = "PELANGGAN" | "KASIR" | "PEMILIK"
export type StatusPesanan = "MENUNGGU_BAYAR" | "SELESAI" | "DIBATALKAN"
export type MetodePembayaran = "TUNAI" | "QRIS"
export type Tier = "BASIC" | "SILVER" | "GOLD"

export interface ApiErrorBody {
  status: number
  kode: string
  pesan: string
  waktu: string
}

export interface AuthResponse {
  token: string
  tipeToken: string
  userId: number
  username: string
  nama: string
  peran: Peran
}

export interface UserResponse {
  id: number
  username: string
  nama: string
  peran: Peran
  aktif: boolean
  fcmToken: string | null
}

export interface ProfilResponse {
  id: number
  username: string
  nama: string
  peran: Peran
  aktif: boolean
  fcmToken: string | null
  totalPoin: number | null
  tier: Tier | null
  pengali: number | null
  tierBerikutnya: Tier | null
  poinMenujuTierBerikutnya: number | null
  waktuServer: string
}

export interface Produk {
  id: number
  kode: string
  nama: string
  harga: number
  stok: number
  aktif: boolean
  fotoUrl: string | null
}

export interface ProdukRequest {
  kode: string
  nama: string
  harga: number
  stok: number
  aktif?: boolean
}

export interface Promo {
  id: number
  kode: string
  persen: number
  minimalBelanja: number
  kuota: number
  kuotaTerpakai: number
  tanggalMulai: string
  tanggalAkhir: string
  aktif: boolean
}

export interface PromoRequest {
  kode: string
  persen: number
  minimalBelanja: number
  kuota: number
  tanggalMulai: string
  tanggalAkhir: string
  aktif?: boolean
}

export interface ItemPesananRequest {
  produkId: number
  jumlah: number
}

export interface BuatPesananRequest {
  items: ItemPesananRequest[]
  kodePromo?: string | null
}

export interface DetailPesanan {
  produkId: number
  kodeProduk: string | null
  namaProduk: string | null
  jumlah: number
  hargaSatuan: number
  subtotalBaris: number
}

export interface Pembayaran {
  id: number
  pesananId: number
  kasirId: number
  metode: MetodePembayaran
  nominalDiterima: number
  kembalian: number
  waktuBayar: string
}

export interface Pesanan {
  id: number
  kodePesanan: string
  pelangganId: number
  status: StatusPesanan
  subtotal: number
  diskon: number
  pajak: number
  total: number
  kodePromo: string | null
  waktuDibuat: string
  waktuBatasBayar: string
  waktuServer: string
  items: DetailPesanan[]
  pembayaran: Pembayaran | null
}

export interface BayarRequest {
  metode: MetodePembayaran
  nominalDiterima: number
}

export interface Struk {
  id: number
  kodePesanan: string
  status: StatusPesanan
  items: DetailPesanan[]
  subtotal: number
  diskon: number
  pajak: number
  total: number
  kodePromo: string | null
  waktuDibuat: string
  waktuBatasBayar: string
  waktuServer: string
  metodeBayar: MetodePembayaran | null
  nominalDiterima: number | null
  kembalian: number | null
  waktuBayar: string | null
  namaKasir: string | null
}

export interface Pratinjau {
  subtotal: number
  diskonGrosir: number
  diskonPromo: number
  pajak: number
  total: number
}

export interface RincianProduk {
  produkId: number
  kodeProduk: string | null
  namaProduk: string | null
  jumlahTerjual: number
  totalPenjualan: number
}

export interface LaporanHarian {
  tanggal: string
  jumlahPesananSelesai: number
  totalPendapatan: number
  rincian: RincianProduk[]
}

export interface LaporanHari {
  tanggal: string
  jumlahPesananSelesai: number
  totalPendapatan: number
}

export interface LaporanRentang {
  dari: string
  sampai: string
  jumlahPesananSelesai: number
  totalPendapatan: number
  hari: LaporanHari[]
}

export interface Ringkasan {
  tanggal: string
  jumlahPesananSelesai: number
  totalPendapatan: number
  produkTerlaris: RincianProduk[]
  stokMenipis: Produk[]
}

export interface RiwayatKasirItem {
  id: number
  kodePesanan: string
  namaPelanggan: string | null
  status: StatusPesanan
  total: number
  metodeBayar: MetodePembayaran | null
  waktuDibuat: string
  waktuBayar: string | null
}

export interface RiwayatKasirResponse {
  content: RiwayatKasirItem[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface ItemKeranjang {
  produkId: number
  kode: string
  nama: string
  harga: number
  stok: number
  fotoUrl: string | null
  jumlah: number
}
