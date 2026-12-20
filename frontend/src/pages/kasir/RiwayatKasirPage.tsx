import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useQuery } from "@tanstack/react-query"
import { CalendarDays, Eye, Printer, Search } from "lucide-react"
import { ambilProfil } from "@/api/auth"
import { ambilRiwayatKasir, ambilStruk, detailPesanan } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import {
  formatRupiah,
  formatTanggalWaktu,
  geserTanggal,
  tanggalWitaDariServer,
} from "@/lib/format"
import { useDebounce } from "@/hooks/useDebounce"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { StatusBadge } from "@/components/common/StatusBadge"
import { BarisBiaya, TableSkeleton } from "@/components/common/DataView"
import { StrukPesanan } from "@/components/common/StrukPesanan"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "cn"

type FilterStatus = "SEMUA" | "SELESAI" | "DIBATALKAN"

const UKURAN_HALAMAN = 20

function nomorHalaman(total: number, aktif: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i)
  const hasil: (number | "...")[] = [0]
  const mulai = Math.max(1, aktif - 1)
  const akhir = Math.min(total - 2, aktif + 1)
  if (mulai > 1) hasil.push("...")
  for (let i = mulai; i <= akhir; i++) hasil.push(i)
  if (akhir < total - 2) hasil.push("...")
  hasil.push(total - 1)
  return hasil
}

export default function RiwayatKasirPage() {
  useJudulHalaman("Riwayat Pesanan")
  const [status, setStatus] = useState<FilterStatus>("SEMUA")
  const [dari, setDari] = useState("")
  const [sampai, setSampai] = useState("")
  const [cari, setCari] = useState("")
  const cariDebounced = useDebounce(cari, 350)
  const [halaman, setHalaman] = useState(0)

  const [detailId, setDetailId] = useState<number | null>(null)
  const [strukId, setStrukId] = useState<number | null>(null)
  const [siapCetak, setSiapCetak] = useState(false)

  const profil = useQuery({ queryKey: ["profil"], queryFn: ambilProfil })

  useEffect(() => {
    if (profil.data && dari === "" && sampai === "") {
      const hariIni = tanggalWitaDariServer(profil.data.waktuServer)
      setSampai(hariIni)
      setDari(geserTanggal(hariIni, -6))
    }
  }, [profil.data, dari, sampai])

  useEffect(() => {
    setHalaman(0)
  }, [status, dari, sampai, cariDebounced])

  const riwayat = useQuery({
    queryKey: ["kasir-riwayat", status, dari, sampai, cariDebounced, halaman],
    queryFn: () =>
      ambilRiwayatKasir({
        status: status === "SEMUA" ? undefined : status,
        dari: dari === "" ? undefined : dari,
        sampai: sampai === "" ? undefined : sampai,
        q: cariDebounced.trim() === "" ? undefined : cariDebounced.trim(),
        page: halaman,
        size: UKURAN_HALAMAN,
      }),
    enabled: !!profil.data && (dari !== "" || sampai !== ""),
    retry: false,
  })

  const detail = useQuery({
    queryKey: ["kasir-detail", detailId],
    queryFn: () => detailPesanan(detailId as number),
    enabled: detailId !== null,
    retry: false,
  })

  const struk = useQuery({
    queryKey: ["kasir-struk", strukId],
    queryFn: () => ambilStruk(strukId as number),
    enabled: strukId !== null,
    retry: false,
  })

  useEffect(() => {
    if (!siapCetak || !struk.data) return
    const id = window.setTimeout(() => {
      window.print()
      setSiapCetak(false)
      setStrukId(null)
    }, 60)
    return () => window.clearTimeout(id)
  }, [siapCetak, struk.data])

  const data = riwayat.data
  const baris = data?.content ?? []
  const totalHalaman = data?.totalPages ?? 0

  const mulaiData = data && data.totalElements > 0 ? halaman * UKURAN_HALAMAN + 1 : 0
  const akhirData = data ? Math.min((halaman + 1) * UKURAN_HALAMAN, data.totalElements) : 0

  const cetakDariDetail = (id: number) => {
    setStrukId(id)
    setSiapCetak(true)
  }

  return (
    <div>
      <PageHeader
        judul="Riwayat Pesanan"
        deskripsi="Pesanan yang sudah selesai atau dibatalkan."
      />

      <div className="mb-4">
        <Tabs value={status} onValueChange={(v) => setStatus(v as FilterStatus)}>
          <TabsList>
            <TabsTrigger value="SEMUA">Semua</TabsTrigger>
            <TabsTrigger value="SELESAI">Selesai</TabsTrigger>
            <TabsTrigger value="DIBATALKAN">Dibatalkan</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="cari-kode">Cari kode pesanan</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="cari-kode"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Contoh: ORD-20261219"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5 md:w-44">
              <Label htmlFor="dari">Dari tanggal</Label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="dari"
                  type="date"
                  value={dari}
                  onChange={(e) => setDari(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5 md:w-44">
              <Label htmlFor="sampai">Sampai tanggal</Label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="sampai"
                  type="date"
                  value={sampai}
                  onChange={(e) => setSampai(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {riwayat.isLoading || profil.isLoading ? (
        <TableSkeleton kolom={7} />
      ) : riwayat.isError ? (
        <ErrorState pesan={pesanError(riwayat.error)} onCobaLagi={() => riwayat.refetch()} />
      ) : baris.length === 0 ? (
        <EmptyState pesan="Belum ada riwayat pada filter ini." />
      ) : (
        <>
          <Card className="overflow-hidden py-0">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode Pesanan</TableHead>
                    <TableHead>Nama Pelanggan</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Metode Bayar</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {baris.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-semibold text-primary">{item.kodePesanan}</TableCell>
                      <TableCell>{item.namaPelanggan ?? "-"}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatTanggalWaktu(item.waktuDibuat)} WITA
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell>{item.metodeBayar ?? "-"}</TableCell>
                      <TableCell className="tabular font-semibold">{formatRupiah(item.total)}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 w-28"
                          onClick={() => setDetailId(item.id)}
                        >
                          <Eye className="size-3.5" />
                          Detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Menampilkan {mulaiData} - {akhirData} dari {data?.totalElements ?? 0} pesanan
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-2"
                disabled={halaman <= 0 || riwayat.isFetching}
                onClick={() => setHalaman((p) => Math.max(0, p - 1))}
              >
                ‹ Sebelumnya
              </Button>
              {nomorHalaman(totalHalaman, halaman).map((n, idx) =>
                n === "..." ? (
                  <span key={`elipsis-${idx}`} className="px-1.5 text-sm text-muted-foreground">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setHalaman(n)}
                    disabled={riwayat.isFetching}
                    className={cn(
                      "tabular inline-flex size-9 items-center justify-center rounded-md text-sm font-medium transition-colors duration-150",
                      n === halaman
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-muted text-foreground hover:bg-border"
                    )}
                    aria-label={`Halaman ${n + 1}`}
                    aria-current={n === halaman ? "page" : undefined}
                  >
                    {n + 1}
                  </button>
                )
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-2"
                disabled={halaman + 1 >= totalHalaman || riwayat.isFetching}
                onClick={() => setHalaman((p) => p + 1)}
              >
                Selanjutnya ›
              </Button>
            </div>
          </div>
        </>
      )}

      <Dialog open={detailId !== null} onOpenChange={(buka) => !buka && setDetailId(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          {detail.isLoading ? (
            <Skeleton className="h-64 w-full rounded-lg" />
          ) : detail.isError ? (
            <ErrorState pesan={pesanError(detail.error)} onCobaLagi={() => detail.refetch()} />
          ) : detail.data ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  {detail.data.kodePesanan}
                  <StatusBadge status={detail.data.status} />
                </DialogTitle>
                <DialogDescription>
                  Dibuat {formatTanggalWaktu(detail.data.waktuDibuat)} WITA
                </DialogDescription>
              </DialogHeader>

              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produk</TableHead>
                      <TableHead>Harga</TableHead>
                      <TableHead>Jumlah</TableHead>
                      <TableHead>Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.data.items.map((item) => (
                      <TableRow key={item.produkId}>
                        <TableCell>
                          <div className="font-semibold">{item.namaProduk ?? "-"}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.kodeProduk ?? "-"}
                          </div>
                        </TableCell>
                        <TableCell className="tabular">
                          {formatRupiah(item.hargaSatuan)}
                        </TableCell>
                        <TableCell className="tabular">{item.jumlah}</TableCell>
                        <TableCell className="tabular">
                          {formatRupiah(item.subtotalBaris)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <BarisBiaya label="Subtotal" nilai={formatRupiah(detail.data.subtotal)} />
                <BarisBiaya
                  label="Diskon"
                  keterangan={detail.data.kodePromo ? detail.data.kodePromo : undefined}
                  nilai={
                    detail.data.diskon > 0
                      ? `-${formatRupiah(detail.data.diskon)}`
                      : formatRupiah(0)
                  }
                />
                <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(detail.data.pajak)} />
                <Separator className="my-2" />
                <BarisBiaya label="Total" nilai={formatRupiah(detail.data.total)} tebal />
              </div>

              {detail.data.pembayaran ? (
                <div className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm">
                  <div className="mb-1 font-semibold">Pembayaran</div>
                  <BarisBiaya label="Metode" nilai={detail.data.pembayaran.metode} />
                  <BarisBiaya
                    label="Nominal diterima"
                    nilai={formatRupiah(detail.data.pembayaran.nominalDiterima)}
                  />
                  <BarisBiaya
                    label="Kembalian"
                    nilai={formatRupiah(detail.data.pembayaran.kembalian)}
                  />
                  <BarisBiaya
                    label="Waktu bayar"
                    nilai={`${formatTanggalWaktu(detail.data.pembayaran.waktuBayar)} WITA`}
                  />
                </div>
              ) : null}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDetailId(null)}>
                  Tutup
                </Button>
                {detail.data.status === "SELESAI" ? (
                  <Button
                    type="button"
                    onClick={() => cetakDariDetail(detail.data.id)}
                    disabled={struk.isFetching && strukId === detail.data.id}
                  >
                    <Printer className="size-4" />
                    {struk.isFetching && strukId === detail.data.id ? "Menyiapkan..." : "Cetak Struk"}
                  </Button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {siapCetak && struk.data
        ? createPortal(
            <div id="area-struk" className="hidden print:block">
              <StrukPesanan struk={struk.data} />
            </div>,
            document.body
          )
        : null}
    </div>
  )
}
