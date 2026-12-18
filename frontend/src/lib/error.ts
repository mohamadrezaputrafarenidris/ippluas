import axios from "axios"
import type { ApiErrorBody } from "@/types"

/** Ambil pesan baku dari error API. Pesan ditampilkan apa adanya. */
export function pesanError(error: unknown, cadangan = "Terjadi kesalahan. Coba lagi."): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiErrorBody> | undefined
    if (data && typeof data.pesan === "string" && data.pesan.trim() !== "") {
      return data.pesan
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
      return "Tidak dapat terhubung ke server."
    }
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return cadangan
}

export function kodeError(error: unknown): string | null {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiErrorBody> | undefined
    return data?.kode ?? null
  }
  return null
}

export function statusError(error: unknown): number | null {
  if (axios.isAxiosError(error)) {
    return error.response?.status ?? null
  }
  return null
}
