import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useQuery } from "@tanstack/react-query"
import { Eye, Printer, Search } from "lucide-react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { RiwayatKasirItem } from "@/types"

type FilterStatus = "SEMUA" | "SELESAI" | "DIBATALKAN"

const UKURAN_HALAMAN = 20

export default function RiwayatKasirPage() {
  useJudulHalaman("Riwayat Pesanan")
  const [status, setStatus] = useState<FilterStatus>("SEMUA")
  const [dari, setDari] = useState("")
  const [sampai, setSampai] = useState("")
  const [cari, setCari] = useState("")
  const cariDebounced = useDebounce(cari, 350)
  const [halaman, setHalaman] = useState(0)

  const [detailId, setDetailId] = useState<number | null>(null)
  const [strukTarget, setStrukTarget] = useState<RiwayatKasirItem | null>(null)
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
    queryKey: ["kasir-struk", strukTarget?.id],
    queryFn: () => ambilStruk(strukTarget!.id),
    enabled: strukTarget !== null,
    retry: false,
  })

  useEffect(() => {
    if (!siapCetak || !struk.data) return
    const id = window.setTimeout(() => {
      window.print()
      setSiapCetak(false)
    }, 60)
    return () => window.clearTimeout(id)
  }, [siapCetak, struk.data])

  const data = riwayat.data
  const baris = data?.content ?? []
  const totalHalaman = data?.totalPages ?? 0

  return (
    <div>
      <PageHeader
        judul="Riwayat Pesanan"
        deskripsi="Pesanan yang sudah selesai atau dibatalkan."
      />

      <Card className="mb-4">
        <CardContent className="flex flex-wrap items-end gap-3 p-3">
          <div className="flex w-40 flex-col gap-1">
            <Label htmlFor="filter-status" className="text-xs">
              Status
            </Label>
            <Select value={status} onValueChange={(v) => setStatus(v as FilterStatus)}>
              <SelectTrigger id="filter-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SEMUA">Semua</SelectItem>
                <SelectItem value="SELESAI">Selesai</SelectItem>
                <SelectItem value="DIBATALKAN">Dibatalkan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-40 flex-col gap-1">
            <Label htmlFor="dari" className="text-xs">
              Dari tanggal
            </Label>
            <Input
              id="dari"
              type="date"
              value={dari}
              onChange={(e) => setDari(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex w-40 flex-col gap-1">
            <Label htmlFor="sampai" className="text-xs">
              Sampai tanggal
            </Label>
            <Input
              id="sampai"
              type="date"
              value={sampai}
              onChange={(e) => setSampai(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex min-w-[170px] flex-1 flex-col gap-1">
            <Label htmlFor="cari-kode" className="text-xs">
              Cari kode pesanan
            </Label>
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
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode Pesanan</TableHead>
                    <TableHead>Nama Pelanggan</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Metode Bayar</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {baris.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium whitespace-nowrap">
                        {item.kodePesanan}
                      </TableCell>
                      <TableCell>{item.namaPelanggan ?? "-"}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatTanggalWaktu(item.waktuDibuat)} WITA
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell>{item.metodeBayar ?? "-"}</TableCell>
                      <TableCell className="tabular text-right font-medium">
                        {formatRupiah(item.total)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" onClick={() => setDetailId(item.id)}>
                            <Eye className="size-3.5" />
                            Detail
                          </Button>
                          {item.status === "SELESAI" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setStrukTarget(item)}
                            >
                              <Printer className="size-3.5" />
                              Cetak Struk
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Halaman {halaman + 1} dari {Math.max(1, totalHalaman)} · {data?.totalElements ?? 0}{" "}
              pesanan
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={halaman <= 0 || riwayat.isFetching}
                onClick={() => setHalaman((p) => Math.max(0, p - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={halaman + 1 >= totalHalaman || riwayat.isFetching}
                onClick={() => setHalaman((p) => p + 1)}
              >
                Berikutnya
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
                <DialogTitle className="flex flex-wrap items-center gap-2 text-base">
                  {detail.data.kodePesanan}
                  <StatusBadge status={detail.data.status} />
                </DialogTitle>
                <DialogDescription>
                  Dibuat {formatTanggalWaktu(detail.data.waktuDibuat)} WITA
                </DialogDescription>
              </DialogHeader>

              <div className="overflow-hidden rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produk</TableHead>
                      <TableHead className="text-right">Harga</TableHead>
                      <TableHead className="text-right">Jumlah</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.data.items.map((item) => (
                      <TableRow key={item.produkId}>
                        <TableCell>
                          <div className="font-medium">{item.namaProduk ?? "-"}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.kodeProduk ?? "-"}
                          </div>
                        </TableCell>
                        <TableCell className="tabular text-right">
                          {formatRupiah(item.hargaSatuan)}
                        </TableCell>
                        <TableCell className="tabular text-right">{item.jumlah}</TableCell>
                        <TableCell className="tabular text-right">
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
                <div className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
                  <div className="mb-1 font-medium">Pembayaran</div>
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
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={strukTarget !== null}
        onOpenChange={(buka) => {
          if (!buka) {
            setStrukTarget(null)
            setSiapCetak(false)
          }
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Struk Pesanan</DialogTitle>
            <DialogDescription>
              Periksa struk lalu tekan Cetak. Hanya area struk yang akan tercetak.
            </DialogDescription>
          </DialogHeader>
          {struk.isLoading ? (
            <Skeleton className="h-96 w-full rounded-lg" />
          ) : struk.isError ? (
            <ErrorState pesan={pesanError(struk.error)} onCobaLagi={() => struk.refetch()} />
          ) : struk.data ? (
            <StrukPesanan struk={struk.data} />
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setStrukTarget(null)}>
              Tutup
            </Button>
            <Button type="button" onClick={() => setSiapCetak(true)} disabled={!struk.data}>
              <Printer className="size-4" />
              Cetak
            </Button>
          </DialogFooter>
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
