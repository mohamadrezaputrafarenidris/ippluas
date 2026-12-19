import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { ItemKeranjang, Produk } from "@/types"

const MAKS_BARIS = 10
const MIN_JUMLAH = 1
const MAKS_JUMLAH = 10

interface KeranjangContextValue {
  items: ItemKeranjang[]
  jumlahBaris: number
  totalUnit: number
  kodePromo: string
  aturKodePromo: (kode: string) => void
  tambah: (produk: Produk, jumlah: number) => string | null
  ubahJumlah: (produkId: number, jumlah: number) => string | null
  hapus: (produkId: number) => void
  kosongkan: () => void
}

const KeranjangContext = createContext<KeranjangContextValue | null>(null)

export function KeranjangProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemKeranjang[]>([])
  const [kodePromo, setKodePromo] = useState("")

  const tambah = useCallback((produk: Produk, jumlah: number): string | null => {
    if (!Number.isInteger(jumlah) || jumlah < MIN_JUMLAH || jumlah > MAKS_JUMLAH) {
      return "Jumlah harus 1 sampai 10."
    }
    let pesan: string | null = null
    setItems((sebelumnya) => {
      const ada = sebelumnya.find((item) => item.produkId === produk.id)
      if (ada) {
        const baru = ada.jumlah + jumlah
        if (baru > MAKS_JUMLAH) {
          pesan = "Jumlah per item maksimal 10."
          return sebelumnya
        }
        if (baru > produk.stok) {
          pesan = "STOK TIDAK CUKUP"
          return sebelumnya
        }
        return sebelumnya.map((item) =>
          item.produkId === produk.id ? { ...item, jumlah: baru, stok: produk.stok } : item
        )
      }
      if (sebelumnya.length >= MAKS_BARIS) {
        pesan = "Keranjang maksimal 10 baris."
        return sebelumnya
      }
      if (jumlah > produk.stok) {
        pesan = "STOK TIDAK CUKUP"
        return sebelumnya
      }
      return [
        ...sebelumnya,
        {
          produkId: produk.id,
          kode: produk.kode,
          nama: produk.nama,
          harga: produk.harga,
          stok: produk.stok,
          fotoUrl: produk.fotoUrl,
          jumlah,
        },
      ]
    })
    return pesan
  }, [])

  const ubahJumlah = useCallback((produkId: number, jumlah: number): string | null => {
    if (!Number.isInteger(jumlah) || jumlah < MIN_JUMLAH || jumlah > MAKS_JUMLAH) {
      return "Jumlah harus 1 sampai 10."
    }
    let pesan: string | null = null
    setItems((sebelumnya) => {
      const item = sebelumnya.find((i) => i.produkId === produkId)
      if (!item) return sebelumnya
      if (jumlah > item.stok) {
        pesan = "STOK TIDAK CUKUP"
        return sebelumnya
      }
      return sebelumnya.map((i) => (i.produkId === produkId ? { ...i, jumlah } : i))
    })
    return pesan
  }, [])

  const hapus = useCallback((produkId: number) => {
    setItems((sebelumnya) => sebelumnya.filter((item) => item.produkId !== produkId))
  }, [])

  const kosongkan = useCallback(() => setItems([]), [])
  const aturKodePromo = useCallback((kode: string) => setKodePromo(kode), [])

  const value = useMemo(
    () => ({
      items,
      jumlahBaris: items.length,
      totalUnit: items.reduce((total, item) => total + item.jumlah, 0),
      kodePromo,
      aturKodePromo,
      tambah,
      ubahJumlah,
      hapus,
      kosongkan,
    }),
    [items, kodePromo, aturKodePromo, tambah, ubahJumlah, hapus, kosongkan]
  )

  return <KeranjangContext.Provider value={value}>{children}</KeranjangContext.Provider>
}

export function useKeranjang(): KeranjangContextValue {
  const ctx = useContext(KeranjangContext)
  if (!ctx) throw new Error("useKeranjang harus dipakai di dalam KeranjangProvider")
  return ctx
}
