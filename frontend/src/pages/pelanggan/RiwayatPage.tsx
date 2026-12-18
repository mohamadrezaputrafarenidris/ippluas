import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Eye, Printer, XCircle } from "lucide-react"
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Pesanan, StatusPesanan } from "@/types"

type FilterStatus = "SEMUA" | StatusPesanan

export default function RiwayatPage() {
  useJudulHalaman("Riwayat Pesanan")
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

  const batal = useMutation({
    mutationFn: (id: number) => batalkanPesananPelanggan(id),
    onSuccess: () => {
      toast.success("Pesanan dibatalkan.")
      setBatalDipesan(null)
      setDetail(null)
      queryClient.invalidateQueries({ queryKey: ["pesanan-saya"] })
      queryClient.invalidateQueries({ queryKey: ["profil"] })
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

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5 sm:w-56">
          <label htmlFor="filter-status" className="text-xs font-medium text-muted-foreground">
            Filter status
          </label>
          <Select value={filter} onValueChange={(v) => setFilter(v as FilterStatus)}>
            <SelectTrigger id="filter-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SEMUA">Semua</SelectItem>
              <SelectItem value="MENUNGGU_BAYAR">Menunggu Bayar</SelectItem>
              <SelectItem value="SELESAI">Selesai</SelectItem>
              <SelectItem value="DIBATALKAN">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button asChild>
          <Link to="/pelanggan/katalog">Pesan Lagi</Link>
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
                <Link to="/pelanggan/katalog">Lihat Katalog</Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setFilter("SEMUA")}>
                Tampilkan Semua
              </Button>
            )
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode Pesanan</TableHead>
                  <TableHead>Waktu Dibuat</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.kodePesanan}</div>
                      {p.status === "MENUNGGU_BAYAR" ? (
                        <HitungMundur batasBayar={p.waktuBatasBayar} waktuServer={p.waktuServer} />
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatTanggalWaktu(p.waktuDibuat)} WITA
                    </TableCell>
                    <TableCell className="tabular text-right font-medium">
                      {formatRupiah(p.total)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="sm" onClick={() => setDetail(p)}>
                          <Eye className="size-3.5" />
                          Detail
                        </Button>
                        {p.status === "MENUNGGU_BAYAR" ? (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setBatalDipesan(p)}
                          >
                            <XCircle className="size-3.5" />
                            Batalkan
                          </Button>
                        ) : null}
                        {p.status === "SELESAI" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/struk/${p.id}`)}
                          >
                            <Printer className="size-3.5" />
                            Struk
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
      )}

      <Dialog open={!!detail} onOpenChange={(buka) => !buka && setDetail(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-base">
                  {detail.kodePesanan}
                  <StatusBadge status={detail.status} />
                </DialogTitle>
                <DialogDescription>
                  Dibuat {formatTanggalWaktu(detail.waktuDibuat)} WITA
                </DialogDescription>
              </DialogHeader>

              {detail.status === "MENUNGGU_BAYAR" ? (
                <div className="flex items-center justify-between rounded-md border border-status-menunggu-border bg-status-menunggu-bg px-3 py-2 text-sm text-status-menunggu">
                  <span>Batas bayar {formatTanggalWaktu(detail.waktuBatasBayar)} WITA</span>
                  <HitungMundur
                    batasBayar={detail.waktuBatasBayar}
                    waktuServer={detail.waktuServer}
                    className="text-status-menunggu"
                  />
                </div>
              ) : null}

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
                    {detail.items.map((item) => (
                      <TableRow key={item.produkId}>
                        <TableCell>
                          <div className="font-medium">{item.namaProduk ?? "-"}</div>
                          <div className="text-xs text-muted-foreground">{item.kodeProduk ?? "-"}</div>
                        </TableCell>
                        <TableCell className="tabular text-right">{formatRupiah(item.hargaSatuan)}</TableCell>
                        <TableCell className="tabular text-right">{item.jumlah}</TableCell>
                        <TableCell className="tabular text-right">{formatRupiah(item.subtotalBaris)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <BarisBiaya label="Subtotal" nilai={formatRupiah(detail.subtotal)} />
                <BarisBiaya
                  label="Diskon promo"
                  keterangan={detail.kodePromo ? detail.kodePromo : undefined}
                  nilai={`-${formatRupiah(detail.diskon)}`}
                />
                <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(detail.pajak)} />
                <Separator className="my-2" />
                <BarisBiaya label="Total" nilai={formatRupiah(detail.total)} tebal />
              </div>

              {detail.pembayaran ? (
                <div className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
                  <div className="mb-1 font-medium">Pembayaran</div>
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

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                {detail.status === "SELESAI" ? (
                  <Button variant="outline" onClick={() => navigate(`/struk/${detail.id}`)}>
                    <Printer className="size-4" />
                    Lihat Struk
                  </Button>
                ) : null}
                {detail.status === "MENUNGGU_BAYAR" ? (
                  <Button variant="destructive" onClick={() => setBatalDipesan(detail)}>
                    <XCircle className="size-4" />
                    Batalkan Pesanan
                  </Button>
                ) : null}
              </div>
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
