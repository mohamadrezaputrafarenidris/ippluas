import client from "@/api/client"
import type { LaporanHarian, LaporanRentang, Ringkasan } from "@/types"

export async function laporanHarian(tanggal: string) {
  const { data } = await client.get<LaporanHarian>("/api/laporan/harian", { params: { tanggal } })
  return data
}

export async function laporanRentang(dari: string, sampai: string) {
  const { data } = await client.get<LaporanRentang>("/api/laporan/rentang", {
    params: { dari, sampai },
  })
  return data
}

export async function ringkasanPemilik() {
  const { data } = await client.get<Ringkasan>("/api/laporan/ringkasan")
  return data
}
