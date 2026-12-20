import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Eye, XCircle } from "lucide-react"
import { toast } from "sonner"
import { batalkanPesananPelanggan, daftarPesananSaya } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { BarisBiaya, TableSkeleton } from "@/components/common/DataView"
import { HitungMundur } from "@/components/common/HitungMundur"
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
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Pesanan, StatusPesanan } from "@/types"

type FilterStatus = "SEMUA" | StatusPesanan

export default function RiwayatPage() {
  useJudulHalaman("Riwayat Pesanan")
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<FilterStatus>("SEMUA")
  const [detail, setDetail] = useState<Pesanan | null>(null)
  const [batalDipesan, setBatalDipesan] = useState<Pesanan | null>(null)

  const query = useQuery({
    queryKey: ["pesanan-saya"],
    queryFn: daftarPesananSaya,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  useEffect(() => {
    const detailId = (location.state as { detailId?: number } | null)?.detailId
    if (!detailId || !query.data) return
    const ketemu = query.data.find((p) => p.id === detailId)
    if (ketemu) setDetail(ketemu)
    navigate(location.pathname, { replace: true, state: null })
  }, [location, query.data, navigate])

  const batal = useMutation({
    mutationFn: (id: number) => batalkanPesananPelanggan(id),
    onSuccess: () => {
      toast.success("Pesanan dibatalkan.")
      setBatalDipesan(null)
      setDetail(null)
      queryClient.invalidateQueries({ queryKey: ["pesanan-saya"] })
    },
    onError: (e) => {
      toast.error(pesanError(e))
      setBatalDipesan(null)
    },
  })

  const daftar = (query.data ?? []).filter((p) => filter === "SEMUA" || p.status === filter)

  return (
    <div>
      <PageHeader judul="Riwayat Pesanan" deskripsi="Semua pesanan yang pernah Anda buat." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterStatus)}>
          <TabsList>
            <TabsTrigger value="SEMUA">Semua</TabsTrigger>
            <TabsTrigger value="MENUNGGU_BAYAR">Menunggu Bayar</TabsTrigger>
            <TabsTrigger value="SELESAI">Selesai</TabsTrigger>
            <TabsTrigger value="DIBATALKAN">Dibatalkan</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button asChild>
          <Link to="/pelanggan/pesan">Pesan Lagi</Link>
        </Button>
      </div>

      {query.isLoading ? (
        <TableSkeleton kolom={5} />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan={filter === "SEMUA" ? "Belum ada pesanan." : "Tidak ada pesanan dengan status ini."}
          aksi={
            filter === "SEMUA" ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/pelanggan/pesan">Buat Pesanan</Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setFilter("SEMUA")}>
                Tampilkan Semua
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden py-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode Pesanan</TableHead>
                  <TableHead>Waktu Dibuat</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-semibold text-primary">{p.kodePesanan}</div>
                      {p.status === "MENUNGGU_BAYAR" ? (
                        <div className="mt-1 flex justify-center">
                          <HitungMundur
                            batasBayar={p.waktuBatasBayar}
                            waktuServer={p.waktuServer}
                            className="inline-flex rounded-full bg-status-menunggu-bg px-2 py-0.5 text-status-menunggu"
                          />
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatTanggalWaktu(p.waktuDibuat)} WITA
                    </TableCell>
                    <TableCell className="tabular font-semibold">{formatRupiah(p.total)}</TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="outline" size="sm" className="h-9 w-28" onClick={() => setDetail(p)}>
                          <Eye className="size-3.5" />
                          Detail
                        </Button>
                        <Button
                          variant={p.status === "MENUNGGU_BAYAR" ? "destructive" : "outline"}
                          size="sm"
                          className="h-9 w-28"
                          disabled={p.status !== "MENUNGGU_BAYAR"}
                          title={p.status !== "MENUNGGU_BAYAR" ? "Pesanan tidak dapat dibatalkan" : undefined}
                          onClick={() => setBatalDipesan(p)}
                        >
                          <XCircle className="size-3.5" />
                          Batalkan
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!detail} onOpenChange={(buka) => !buka && setDetail(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2">
                  {detail.kodePesanan}
                  <StatusBadge status={detail.status} />
                </DialogTitle>
                <DialogDescription>
                  Dibuat {formatTanggalWaktu(detail.waktuDibuat)} WITA
                </DialogDescription>
              </DialogHeader>

              {detail.status === "MENUNGGU_BAYAR" ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-status-menunggu-border bg-status-menunggu-bg px-3 py-2 text-sm text-status-menunggu">
                  <span>Batas bayar {formatTanggalWaktu(detail.waktuBatasBayar)} WITA</span>
                  <HitungMundur
                    batasBayar={detail.waktuBatasBayar}
                    waktuServer={detail.waktuServer}
                    className="text-status-menunggu"
                  />
                </div>
              ) : null}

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
                    {detail.items.map((item) => (
                      <TableRow key={item.produkId}>
                        <TableCell>
                          <div className="font-semibold">{item.namaProduk ?? "-"}</div>
                          <div className="text-xs text-muted-foreground">{item.kodeProduk ?? "-"}</div>
                        </TableCell>
                        <TableCell className="tabular">{formatRupiah(item.hargaSatuan)}</TableCell>
                        <TableCell className="tabular">{item.jumlah}</TableCell>
                        <TableCell className="tabular">{formatRupiah(item.subtotalBaris)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <BarisBiaya label="Subtotal" nilai={formatRupiah(detail.subtotal)} />
                <BarisBiaya
                  label="Diskon"
                  keterangan={detail.kodePromo ? detail.kodePromo : undefined}
                  nilai={detail.diskon > 0 ? `-${formatRupiah(detail.diskon)}` : formatRupiah(0)}
                />
                <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(detail.pajak)} />
                <Separator className="my-2" />
                <BarisBiaya label="Total" nilai={formatRupiah(detail.total)} tebal />
              </div>

              {detail.pembayaran ? (
                <div className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm">
                  <div className="mb-1 font-semibold">Pembayaran</div>
                  <BarisBiaya label="Metode" nilai={detail.pembayaran.metode} />
                  <BarisBiaya
                    label="Nominal diterima"
                    nilai={formatRupiah(detail.pembayaran.nominalDiterima)}
                  />
                  <BarisBiaya label="Kembalian" nilai={formatRupiah(detail.pembayaran.kembalian)} />
                  <BarisBiaya
                    label="Waktu bayar"
                    nilai={`${formatTanggalWaktu(detail.pembayaran.waktuBayar)} WITA`}
                  />
                </div>
              ) : null}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDetail(null)}>
                  Tutup
                </Button>
                {detail.status === "MENUNGGU_BAYAR" ? (
                  <Button variant="destructive" onClick={() => setBatalDipesan(detail)}>
                    <XCircle className="size-4" />
                    Batalkan Pesanan
                  </Button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!batalDipesan}
        onOpenChange={(buka) => !buka && setBatalDipesan(null)}
        judul="Batalkan pesanan?"
        deskripsi={
          batalDipesan
            ? `Pesanan ${batalDipesan.kodePesanan} akan dibatalkan dan tidak dapat dibayar lagi.`
            : ""
        }
        labelKonfirmasi="Ya, Batalkan"
        destruktif
        sedangProses={batal.isPending}
        onKonfirmasi={() => {
          if (batalDipesan) batal.mutate(batalDipesan.id)
        }}
      />
    </div>
  )
}
