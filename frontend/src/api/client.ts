import axios from "axios"
import type { Peran } from "@/types"

export const KUNCI_SESI = "kasir-umkm-sesi"

export interface Sesi {
  token: string
  userId: number
  username: string
  nama: string
  peran: Peran
}

export function bacaSesi(): Sesi | null {
  try {
    const mentah = localStorage.getItem(KUNCI_SESI)
    if (!mentah) return null
    const sesi = JSON.parse(mentah) as Sesi
    if (!sesi.token || !sesi.peran) return null
    return sesi
  } catch {
    return null
  }
}

export function simpanSesi(sesi: Sesi): void {
  localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi))
}

export function hapusSesi(): void {
  localStorage.removeItem(KUNCI_SESI)
}

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
})

client.interceptors.request.use((config) => {
  const sesi = bacaSesi()
  if (sesi?.token) {
    config.headers.Authorization = `Bearer ${sesi.token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url: string = error.config?.url ?? ""
    const endpointAuth = url.includes("/api/auth/")

    if (status === 401 && !endpointAuth) {
      hapusSesi()
      if (window.location.pathname !== "/login") {
        window.location.assign("/login")
      }
    }

    if (status === 403 && !endpointAuth) {
      if (window.location.pathname !== "/akses-ditolak") {
        window.location.assign("/akses-ditolak")
      }
    }

    return Promise.reject(error)
  }
)

export default client
