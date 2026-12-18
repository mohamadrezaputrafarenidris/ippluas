import client from "@/api/client"
import type { UserResponse } from "@/types"

export async function daftarKasir() {
  const { data } = await client.get<UserResponse[]>("/api/pemilik/kasir")
  return data
}

export async function buatKasir(username: string, password: string, nama: string) {
  const { data } = await client.post<UserResponse>("/api/pemilik/kasir", { username, password, nama })
  return data
}

export async function ubahAktifKasir(id: number, aktif: boolean) {
  const { data } = await client.put<UserResponse>(`/api/pemilik/kasir/${id}/aktif`, { aktif })
  return data
}
