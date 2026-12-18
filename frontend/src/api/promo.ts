import client from "@/api/client"
import type { Promo, PromoRequest } from "@/types"

export async function daftarPromo() {
  const { data } = await client.get<Promo[]>("/api/promo")
  return data
}

export async function buatPromo(body: PromoRequest) {
  const { data } = await client.post<Promo>("/api/promo", body)
  return data
}

export async function ubahPromo(id: number, body: PromoRequest) {
  const { data } = await client.put<Promo>(`/api/promo/${id}`, body)
  return data
}
