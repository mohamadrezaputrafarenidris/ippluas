import client from "@/api/client"
import type { Produk, ProdukRequest } from "@/types"

export async function daftarProduk(q?: string) {
  const { data } = await client.get<Produk[]>("/api/produk", { params: q ? { q } : undefined })
  return data
}

export async function buatProduk(body: ProdukRequest) {
  const { data } = await client.post<Produk>("/api/produk", body)
  return data
}

export async function ubahProduk(id: number, body: ProdukRequest) {
  const { data } = await client.put<Produk>(`/api/produk/${id}`, body)
  return data
}

export async function nonaktifkanProduk(id: number) {
  const { data } = await client.delete<Produk>(`/api/produk/${id}`)
  return data
}

export async function ubahStokProduk(id: number, stok: number) {
  const { data } = await client.patch<Produk>(`/api/produk/${id}/stok`, { stok })
  return data
}

export async function unggahFotoProduk(id: number, file: File) {
  const form = new FormData()
  form.append("file", file)
  const { data } = await client.post<Produk>(`/api/produk/${id}/foto`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return data
}

export async function hapusFotoProduk(id: number) {
  const { data } = await client.delete<Produk>(`/api/produk/${id}/foto`)
  return data
}
