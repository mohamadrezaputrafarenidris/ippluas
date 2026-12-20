import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CheckCircle2, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { daftarProduk } from "@/api/produk"
import { buatPesanan, pratinjauPesanan } from "@/api/pesanan"
import { useKeranjang } from "@/context/KeranjangContext"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { useDebounce } from "@/hooks/useDebounce"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { FotoProduk } from "@/components/common/FotoProduk"
import { PanelPesanan } from "@/components/pelanggan/PanelPesanan"
import { EmptyState, ErrorState } from "@/components/common/State"
import { HitungMundur } from "@/components/common/HitungMundur"
import { BarisBiaya } from "@/components/common/DataView"
import { Stepper } from "@/components/common/Stepper"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"
import type { ItemPesananRequest, Pesanan, Produk } from "@/types"

const MAKS_BARIS = 10
const MAKS_JUMLAH = 10

export default function BuatPesananPage() {
  useJudulHalaman("Buat Pesanan")
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const keranjang = useKeranjang()

  // ---- Pencarian katalog (kolom kiri) ----
  const [cari, setCari] = useState("")
  const cariDebounced = useDebounce(cari, 350)

  const query = useQuery({
    queryKey: ["produk", cariDebounced],
    queryFn: () => daftarProduk(cariDebounced),
  })

  const daftar = useMemo(
    () => [...(query.data ?? [])].sort((a, b) => a.nama.localeCompare(b.nama, "id")),
    [query.data]
  )

  const adaPencarian = cari.trim() !== ""

  // ---- State pesanan & perhitungan otomatis ----
  const [inputPromo, setInputPromo] = useState("")
  const [galatBuat, setGalatBuat] = useState<string | null>(null)
  const [konfirmasiBuka, setKonfirmasiBuka] = useState(false)
  const [selesai, setSelesai] = useState<Pesanan | null>(null)
  const [sheetBuka, setSheetBuka] = useState(false)

  const kodePromo = keranjang.kodePromo.trim().toUpperCase()

  const itemsKey = useMemo(
    () =>
      JSON.stringify(
        [...keranjang.items]
          .map((item) => ({ produkId: item.produkId, jumlah: item.jumlah }))
          .sort((a, b) => a.produkId - b.produkId)
      ),
    [keranjang.items]
  )
  const itemsKeyDebounced = useDebounce(itemsKey, 400)
  const itemsUntukHitung = useMemo<ItemPesananRequest[]>(
    () => JSON.parse(itemsKeyDebounced) as ItemPesananRequest[],
    [itemsKeyDebounced]
  )
  const menungguDebounce = itemsKey !== itemsKeyDebounced
  const adaItem = keranjang.items.length > 0

  const dasar = useQuery({
    queryKey: ["pratinjau-dasar", itemsKeyDebounced],
    queryFn: () => pratinjauPesanan({ items: itemsUntukHitung, kodePromo: null }),
    enabled: itemsUntukHitung.length > 0,
    placeholderData: keepPreviousData,
    retry: false,
  })

  const promo = useQuery({
    queryKey: ["pratinjau-promo", itemsKeyDebounced, kodePromo],
    queryFn: () => pratinjauPesanan({ items: itemsUntukHitung, kodePromo }),
    enabled: itemsUntukHitung.length > 0 && kodePromo !== "",
    placeholderData: keepPreviousData,
    retry: false,
  })

  const promoValid =
    kodePromo !== "" &&
    itemsUntukHitung.length > 0 &&
    promo.isSuccess &&
    !promo.isError &&
    promo.data !== undefined
  const pesanPromo =
    kodePromo !== "" && promo.isError && itemsUntukHitung.length > 0
      ? pesanError(promo.error)
      : null

  const promoPernahBerhasil = useRef<string | null>(null)
  useEffect(() => {
    if (kodePromo === "") {
      promoPernahBerhasil.current = null
      return
    }
    if (promoValid && !promo.isFetching && promo.data && promo.data.diskonPromo > 0) {
      promoPernahBerhasil.current = kodePromo
    }
  }, [kodePromo, promoValid, promo.isFetching, promo.data])

  const promoJadiTidakBerlaku =
    pesanPromo !== null &&
    !promo.isFetching &&
    promoPernahBerhasil.current === kodePromo

  const hasilDasar = adaItem && !menungguDebounce ? dasar.data : undefined
  const hasil = promoValid && promo.data ? promo.data : hasilDasar
  const menghitung = adaItem && (menungguDebounce || dasar.isFetching || (kodePromo !== "" && promo.isFetching))
  const galatDasar =
    adaItem && !menungguDebounce && dasar.isError ? pesanError(dasar.error) : null

  useEffect(() => {
    setGalatBuat(null)
  }, [itemsKey, kodePromo])

  const buat = useMutation({
    mutationFn: () =>
      buatPesanan({
        items: keranjang.items.map((item) => ({ produkId: item.produkId, jumlah: item.jumlah })),
        kodePromo: promoValid ? kodePromo : null,
      }),
    onSuccess: (data) => {
      setSelesai(data)
      setKonfirmasiBuka(false)
      setGalatBuat(null)
      setInputPromo("")
      promoPernahBerhasil.current = null
      keranjang.kosongkan()
      keranjang.aturKodePromo("")
      queryClient.invalidateQueries({ queryKey: ["pesanan-saya"] })
      queryClient.invalidateQueries({ queryKey: ["profil"] })
      queryClient.invalidateQueries({ queryKey: ["produk"] })
      toast.success("Pesanan berhasil dibuat.")
    },
    onError: (e) => {
      const pesan = pesanError(e)
      setKonfirmasiBuka(false)
      setGalatBuat(pesan)
      toast.error(pesan)
    },
  })

  const terapkanPromo = () => {
    const kode = inputPromo.trim().toUpperCase()
    if (kode === "") return
    promoPernahBerhasil.current = null
    keranjang.aturKodePromo(kode)
  }

  const hapusPromo = () => {
    promoPernahBerhasil.current = null
    setInputPromo("")
    keranjang.aturKodePromo("")
  }

  const resetPesanan = () => {
    keranjang.kosongkan()
    keranjang.aturKodePromo("")
    setInputPromo("")
    promoPernahBerhasil.current = null
    setGalatBuat(null)
  }

  const buatItem = (produk: Produk) => {
    const galat = keranjang.tambah(produk, 1)
    if (galat) toast.error(galat)
  }

  const ubahJumlah = (produkId: number, jumlah: number) => {
    const galat = keranjang.ubahJumlah(produkId, jumlah)
    if (galat) toast.error(galat)
  }

  const hapusItem = (produkId: number) => {
    keranjang.hapus(produkId)
  }

  const bisaBuat =
    adaItem &&
    !menungguDebounce &&
    !menghitung &&
    !galatDasar &&
    !!hasil &&
    !buat.isPending

  const propPanel = {
    items: keranjang.items,
    totalUnit: keranjang.totalUnit,
    onUbahJumlah: ubahJumlah,
    onHapus: hapusItem,
    onReset: resetPesanan,
    inputPromo,
    onInputPromoChange: setInputPromo,
    onTerapkanPromo: terapkanPromo,
    onHapusPromo: hapusPromo,
    kodePromoAktif: kodePromo,
    promoValid: promoValid && !promoJadiTidakBerlaku,
    pesanPromo,
    promoJadiTidakBerlaku,
    hasil,
    galatDasar,
    menghitung,
    bisaBuat,
    sedangBuat: buat.isPending,
    galatBuat,
    onBuat: () => setKonfirmasiBuka(true),
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6">
      <div className={cn(adaItem && "pb-24 lg:pb-0")}>
        <div className="mb-5 rounded-xl border border-border bg-card p-5 shadow-soft">
          <h1 className="font-heading text-[26px] leading-tight font-semibold">Buat Pesanan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih menu lalu atur jumlahnya. Total dihitung otomatis oleh server.
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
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
        </div>

        {query.isLoading ? (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-3.5 shadow-soft">
                <Skeleton className="aspect-[5/3] w-full rounded-lg" />
                <div className="flex flex-col gap-2 pt-3">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
        ) : daftar.length === 0 ? (
          <EmptyState
            pesan={adaPencarian ? "Produk tidak ditemukan." : "Belum ada produk."}
            aksi={
              adaPencarian ? (
                <Button variant="outline" size="sm" onClick={() => setCari("")}>
                  Hapus Pencarian
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">
            {daftar.map((produk) => {
              const item = keranjang.items.find((i) => i.produkId === produk.id)
              const jumlah = item?.jumlah ?? 0
              const maks = Math.min(MAKS_JUMLAH, produk.stok)
              const barisPenuh = !item && keranjang.jumlahBaris >= MAKS_BARIS
              const habis = produk.stok <= 0
              return (
                <div
                  key={produk.id}
                  className="flex h-full flex-col rounded-xl border border-border bg-card p-3.5 shadow-soft transition-colors duration-150 hover:shadow-hover"
                >
                  <div className="relative aspect-[5/3] w-full overflow-hidden rounded-lg bg-surface-muted">
                    <FotoProduk
                      fotoUrl={produk.fotoUrl}
                      alt={produk.nama}
                      className="size-full"
                      width={600}
                      height={360}
                    />
                    <span
                      className={cn(
                        "absolute top-2 right-2 rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm",
                        habis ? "bg-destructive-soft text-destructive" : "bg-white/90 text-foreground"
                      )}
                    >
                      {habis ? "Habis" : `Stok: ${produk.stok}`}
                    </span>
                  </div>
                  <div className="pt-3">
                    <div className="truncate text-[15px] leading-snug font-semibold">{produk.nama}</div>
                    <div className="text-xs text-muted-foreground">{produk.kode}</div>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <div className="tabular text-base font-bold text-primary">
                      {formatRupiah(produk.harga)}
                    </div>
                    {habis ? (
                      <Button size="sm" disabled>
                        Stok habis
                      </Button>
                    ) : item ? (
                      <Stepper
                        nama={produk.nama}
                        jumlah={jumlah}
                        maks={maks}
                        onKurang={() => ubahJumlah(produk.id, jumlah - 1)}
                        onTambah={() => ubahJumlah(produk.id, jumlah + 1)}
                      />
                    ) : (
                      <Button
                        size="sm"
                        className="h-9"
                        disabled={barisPenuh}
                        onClick={() => buatItem(produk)}
                      >
                        <Plus className="size-3.5" />
                        {barisPenuh ? "Maksimal 10" : "Tambah"}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto">
        <PanelPesanan {...propPanel} />
      </aside>

      {adaItem ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">{keranjang.totalUnit} item</div>
              <div className="tabular truncate text-base font-semibold">
                {hasil ? formatRupiah(hasil.total) : "Menghitung..."}
              </div>
            </div>
            <Button size="lg" className="h-11 shrink-0" onClick={() => setSheetBuka(true)}>
              Lihat Pesanan
            </Button>
          </div>
        </div>
      ) : null}

      <Sheet open={sheetBuka} onOpenChange={setSheetBuka}>
        <SheetContent side="bottom" className="max-h-[88svh] overflow-y-auto rounded-t-xl p-0">
          <SheetHeader className="px-4 pt-4 pb-0">
            <SheetTitle className="sr-only">Pesanan Anda</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-4">
            <PanelPesanan {...propPanel} />
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={konfirmasiBuka} onOpenChange={setKonfirmasiBuka}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat pesanan?</DialogTitle>
            <DialogDescription>
              Periksa kembali pesanan Anda sebelum dikirim ke kasir.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <BarisBiaya label="Jumlah item" nilai={`${keranjang.totalUnit} item`} />
            <BarisBiaya
              label="Total bayar"
              nilai={hasil ? formatRupiah(hasil.total) : "-"}
              tebal
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setKonfirmasiBuka(false)}
              disabled={buat.isPending}
            >
              Batal
            </Button>
            <Button type="button" onClick={() => buat.mutate()} disabled={buat.isPending || !bisaBuat}>
              {buat.isPending ? "Membuat pesanan..." : "Buat Pesanan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selesai} onOpenChange={(buka) => !buka && setSelesai(null)}>
        <DialogContent className="sm:max-w-md">
          {selesai ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-status-selesai" />
                  Pesanan Berhasil Dibuat
                </DialogTitle>
                <DialogDescription>
                  Tunjukkan kode pesanan ini ke kasir untuk membayar.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-center">
                <div className="text-xs text-muted-foreground">Kode Pesanan</div>
                <div className="tabular font-heading text-lg font-semibold tracking-wide">
                  {selesai.kodePesanan}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <BarisBiaya label="Total bayar" nilai={formatRupiah(selesai.total)} tebal />
                <p className="text-sm text-muted-foreground">
                  Batas waktu bayar: {formatJamWita(selesai.waktuBatasBayar)} WITA (
                  {formatTanggalWaktu(selesai.waktuBatasBayar)})
                </p>
                <HitungMundur
                  batasBayar={selesai.waktuBatasBayar}
                  waktuServer={selesai.waktuServer}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSelesai(null)}>
                  Tutup
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setSelesai(null)
                    navigate("/pelanggan/riwayat")
                  }}
                >
                  Lihat Riwayat
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
