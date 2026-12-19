import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { daftarFcmToken, pasangListenerPesan } from "@/lib/fcm"
import { bacaSesi, hapusSesi, simpanSesi, type Sesi } from "@/api/client"
import { login as apiLogin } from "@/api/auth"
import { useKeranjang } from "@/context/KeranjangContext"
import type { Peran } from "@/types"

interface AuthContextValue {
  sesi: Sesi | null
  masuk: (username: string, password: string) => Promise<Sesi>
  keluar: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesi, setSesi] = useState<Sesi | null>(() => bacaSesi())
  const keranjang = useKeranjang()

  useEffect(() => {
    if (!sesi) return
    let berhenti = () => {}
    daftarFcmToken().catch(() => {})
    berhenti = pasangListenerPesan()
    return () => berhenti()
  }, [sesi])

  const masuk = useCallback(async (username: string, password: string) => {
    const res = await apiLogin(username, password)
    const baru: Sesi = {
      token: res.token,
      userId: res.userId,
      username: res.username,
      nama: res.nama,
      peran: res.peran,
    }
    simpanSesi(baru)
    setSesi(baru)
    return baru
  }, [])

  const { kosongkan, aturKodePromo } = keranjang
  const keluar = useCallback(() => {
    hapusSesi()
    setSesi(null)
    kosongkan()
    aturKodePromo("")
  }, [kosongkan, aturKodePromo])

  const value = useMemo(() => ({ sesi, masuk, keluar }), [sesi, masuk, keluar])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider")
  return ctx
}

export function pathDashboard(peran: Peran): string {
  if (peran === "PELANGGAN") return "/pelanggan"
  if (peran === "KASIR") return "/kasir"
  return "/pemilik"
}
