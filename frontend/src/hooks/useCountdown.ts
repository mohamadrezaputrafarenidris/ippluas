import { useEffect, useMemo, useState } from "react"
import { parseWita } from "@/lib/format"

/**
 * Hitung mundur memakai selisih (waktuBatasBayar - waktuServer) saat data diterima,
 * bukan jam perangkat. Mengembalikan sisa detik (null bila data waktu tidak lengkap).
 */
export function useCountdown(batasBayar?: string | null, waktuServer?: string | null): number | null {
  const batas = useMemo(() => {
    if (!batasBayar || !waktuServer) return null
    const selisihServerPerangkat = parseWita(waktuServer).getTime() - Date.now()
    return parseWita(batasBayar).getTime() - selisihServerPerangkat
  }, [batasBayar, waktuServer])

  const [, setDetak] = useState(0)

  useEffect(() => {
    if (batas === null) return
    const id = window.setInterval(() => setDetak((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [batas])

  if (batas === null) return null
  return Math.max(0, Math.floor((batas - Date.now()) / 1000))
}

/** Ambang "hampir kedaluwarsa": 5 menit tersisa. */
export const AMBANG_HAMPIR_KEDALUWARSA_DETIK = 5 * 60
