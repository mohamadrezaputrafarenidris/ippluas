import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Minus, Plus, Search, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { daftarProduk } from "@/api/produk"
import { useKeranjang } from "@/context/KeranjangContext"
import { pesanError } from "@/lib/error"
import { formatRupiah } from "@/lib/format"
import { useDebounce } from "@/hooks/useDebounce"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

type Urutan = "nama-asc" | "nama-desc" | "harga-asc" | "harga-desc"

export default function KatalogPage() {
  useJudulHalaman("Katalog")
  const keranjang = useKeranjang()

  const [cari, setCari] = useState("")
  const cariDebounced = useDebounce(cari, 350)
  const [hanyaTersedia, setHanyaTersedia] = useState(false)
  const [hargaMin, setHargaMin] = useState("")
  const [hargaMax, setHargaMax] = useState("")
  const [urutan, setUrutan] = useState<Urutan>("nama-asc")
  const [jumlahPerProduk, setJumlahPerProduk] = useState<Record<number, number>>({})

  const query = useQuery({
    queryKey: ["produk", cariDebounced],
    queryFn: () => daftarProduk(cariDebounced),
  })

  const daftar = useMemo(() => {
    const min = hargaMin.trim() === "" ? null : Number(hargaMin)
    const max = hargaMax.trim() === "" ? null : Number(hargaMax)
    const hasil = (query.data ?? []).filter((produk) => {
      if (hanyaTersedia && produk.stok <= 0) return false
      if (min !== null && Number.isFinite(min) && produk.harga < min) return false
      if (max !== null && Number.isFinite(max) && produk.harga > max) return false
      return true
    })
    return [...hasil].sort((a, b) => {
      if (urutan === "nama-asc") return a.nama.localeCompare(b.nama, "id")
      if (urutan === "nama-desc") return b.nama.localeCompare(a.nama, "id")
      if (urutan === "harga-asc") return a.harga - b.harga
      return b.harga - a.harga
    })
  }, [query.data, hanyaTersedia, hargaMin, hargaMax, urutan])

  const adaFilter = cari.trim() !== "" || hanyaTersedia || hargaMin.trim() !== "" || hargaMax.trim() !== ""

  const resetFilter = () => {
    setCari("")
    setHanyaTersedia(false)
    setHargaMin("")
    setHargaMax("")
    setUrutan("nama-asc")
  }

  const jumlahUntuk = (id: number, stok: number) => {
    const maks = Math.min(10, stok)
    const nilai = jumlahPerProduk[id] ?? 1
    return Math.max(1, Math.min(nilai, Math.max(1, maks)))
  }

  const ubahJumlah = (id: number, nilai: number, stok: number) => {
    const maks = Math.min(10, stok)
    const bersih = Number.isFinite(nilai) ? Math.floor(nilai) : 1
    setJumlahPerProduk((sebelumnya) => ({
      ...sebelumnya,
      [id]: Math.max(1, Math.min(bersih, Math.max(1, maks))),
    }))
  }

  const tambah = (produk: (typeof daftar)[number]) => {
    const jumlah = jumlahUntuk(produk.id, produk.stok)
    const galat = keranjang.tambah(produk, jumlah)
    if (galat) {
      toast.error(galat)
      return
    }
    toast.success(`${produk.nama} (${jumlah}) masuk keranjang.`)
  }

  return (
    <div>
      <PageHeader
        judul="Katalog Produk"
        deskripsi="Pilih produk lalu tambahkan ke keranjang."
        aksi={
          <Button variant="outline" asChild>
            <Link to="/pelanggan/keranjang">
              <ShoppingCart className="size-4" />
              Keranjang
              {keranjang.totalUnit > 0 ? (
                <span className="tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-xs font-semibold text-secondary-foreground">
                  {keranjang.totalUnit}
                </span>
              ) : null}
            </Link>
          </Button>
        }
      />

      <Card className="mb-6">
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="cari">Cari nama atau kode</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="cari"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Contoh: Kopi atau KOPI-001"
                className="pl-9"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="harga-min">Harga minimum</Label>
            <Input
              id="harga-min"
              type="number"
              min={0}
              inputMode="numeric"
              value={hargaMin}
              onChange={(e) => setHargaMin(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="harga-max">Harga maksimum</Label>
            <Input
              id="harga-max"
              type="number"
              min={0}
              inputMode="numeric"
              value={hargaMax}
              onChange={(e) => setHargaMax(e.target.value)}
              placeholder="Tanpa batas"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Urutkan</Label>
            <Select value={urutan} onValueChange={(v) => setUrutan(v as Urutan)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nama-asc">Nama A-Z</SelectItem>
                <SelectItem value="nama-desc">Nama Z-A</SelectItem>
                <SelectItem value="harga-asc">Harga terendah</SelectItem>
                <SelectItem value="harga-desc">Harga tertinggi</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-5">
            <input
              id="hanya-tersedia"
              type="checkbox"
              className="size-4 rounded border-input accent-primary"
              checked={hanyaTersedia}
              onChange={(e) => setHanyaTersedia(e.target.checked)}
            />
            <Label htmlFor="hanya-tersedia" className="cursor-pointer font-normal">
              Hanya tampilkan produk yang tersedia
            </Label>
            {adaFilter ? (
              <Button variant="ghost" size="sm" className="ml-auto" onClick={resetFilter}>
                Reset Filter
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan={adaFilter ? "Produk tidak ditemukan." : "Belum ada produk."}
          aksi={
            adaFilter ? (
              <Button variant="outline" size="sm" onClick={resetFilter}>
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {daftar.map((produk) => {
            const jumlah = jumlahUntuk(produk.id, produk.stok)
            const maks = Math.min(10, produk.stok)
            return (
              <Card key={produk.id} className="justify-between">
                <CardContent className="flex flex-col gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-semibold">{produk.nama}</h2>
                      <span className="shrink-0 text-xs text-muted-foreground">{produk.kode}</span>
                    </div>
                    <div className="tabular mt-2 text-base font-semibold">{formatRupiah(produk.harga)}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {produk.stok > 0 ? `Stok ${produk.stok}` : "Stok habis"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {produk.stok > 0 ? (
                      <>
                        <div className="flex items-center rounded-md border border-input">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-r-none"
                            aria-label={`Kurangi jumlah ${produk.nama}`}
                            disabled={jumlah <= 1}
                            onClick={() => ubahJumlah(produk.id, jumlah - 1, produk.stok)}
                          >
                            <Minus className="size-3.5" />
                          </Button>
                          <input
                            aria-label={`Jumlah ${produk.nama}`}
                            type="number"
                            min={1}
                            max={maks}
                            value={jumlah}
                            onChange={(e) => ubahJumlah(produk.id, Number(e.target.value), produk.stok)}
                            className="tabular h-9 w-11 border-x border-input bg-card text-center text-sm outline-none"
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-l-none"
                            aria-label={`Tambah jumlah ${produk.nama}`}
                            disabled={jumlah >= maks}
                            onClick={() => ubahJumlah(produk.id, jumlah + 1, produk.stok)}
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </div>
                        <Button className="flex-1" onClick={() => tambah(produk)}>
                          Tambah
                        </Button>
                      </>
                    ) : (
                      <Button className="w-full" disabled>
                        Stok habis
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
