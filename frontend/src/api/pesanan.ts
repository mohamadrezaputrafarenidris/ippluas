import client from "@/api/client"
import type {
  BayarRequest,
  BuatPesananRequest,
  Pembayaran,
  Pesanan,
  Pratinjau,
  RiwayatKasirResponse,
  StatusPesanan,
  Struk,
} from "@/types"

export async function pratinjauPesanan(body: BuatPesananRequest) {
  const { data } = await client.post<Pratinjau>("/api/pesanan/pratinjau", body)
  return data
}

export async function buatPesanan(body: BuatPesananRequest) {
  const { data } = await client.post<Pesanan>("/api/pesanan", body)
  return data
}

export async function daftarPesananSaya() {
  const { data } = await client.get<Pesanan[]>("/api/pesanan/saya")
  return data
}

export async function detailPesanan(id: number) {
  const { data } = await client.get<Pesanan>(`/api/pesanan/${id}`)
  return data
}

export async function batalkanPesananPelanggan(id: number) {
  const { data } = await client.post<Pesanan>(`/api/pesanan/${id}/batal`)
  return data
}

export async function ambilStruk(id: number) {
  const { data } = await client.get<Struk>(`/api/pesanan/${id}/struk`)
  return data
}

export interface ParamsRiwayatKasir {
  status?: "SELESAI" | "DIBATALKAN"
  dari?: string
  sampai?: string
  q?: string
  page?: number
  size?: number
}

export async function ambilRiwayatKasir(params: ParamsRiwayatKasir) {
  const { data } = await client.get<RiwayatKasirResponse>("/api/kasir/riwayat", { params })
  return data
}

export async function daftarPesananKasir(status: StatusPesanan, tanggal?: string) {
  const { data } = await client.get<Pesanan[]>("/api/kasir/pesanan", {
    params: { status, ...(tanggal ? { tanggal } : {}) },
  })
  return data
}

export async function detailPesananKasir(kodePesanan: string) {
  const { data } = await client.get<Pesanan>(`/api/kasir/pesanan/${encodeURIComponent(kodePesanan)}`)
  return data
}

export async function bayarPesanan(id: number, body: BayarRequest) {
  const { data } = await client.post<Pembayaran>(`/api/kasir/pesanan/${id}/bayar`, body)
  return data
}

export async function batalkanPesananKasir(id: number) {
  const { data } = await client.post<Pesanan>(`/api/kasir/pesanan/${id}/batal`)
  return data
}
