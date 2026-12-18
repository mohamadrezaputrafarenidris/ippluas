import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Ban, CheckCircle2, Printer } from "lucide-react"
import { toast } from "sonner"
import {
  batalkanPesananKasir,
  bayarPesanan,
  detailPesananKasir,
} from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { ErrorState } from "@/components/common/State"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { BarisBiaya } from "@/components/common/DataView"
import { PenandaWaktu } from "@/components/common/PenandaWaktu"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { MetodePembayaran, Pembayaran } from "@/types"

export default function DetailPesananKasirPage() {
  useJudulHalaman("Detail Pesanan")
  const { kodePesanan = "" } = useParams<{ kodePesanan: string }>()
  const queryClient = useQueryClient()

  const [metode, setMetode] = useState<MetodePembayaran>("TUNAI")
  const [nominal, setNominal] = useState("")
  const [hasilBayar, setHasilBayar] = useState<Pembayaran | null>(null)
  const [konfirmasiBatal, setKonfirmasiBatal] = useState(false)

  const query = useQuery({
    queryKey: ["kasir-detail", kodePesanan],
    queryFn: () => detailPesananKasir(kodePesanan),
    enabled: kodePesanan !== "",
    refetchInterval: (q) => (q.state.data?.status === "MENUNGGU_BAYAR" ? 10_000 : false),
    refetchIntervalInBackground: false,
    retry: false,
  })

  const pesanan = query.data

  useEffect(() => {
    if (metode === "QRIS" && pesanan) {
      setNominal(String(pesanan.total))
    }
  }, [metode, pesanan])

  const bayar = useMutation({
    mutationFn: () => {
      if (!pesanan) throw new Error("Pesanan belum dimuat.")
      const nilai = metode === "QRIS" ? pesanan.total : Number(nominal)
      return bayarPesanan(pesanan.id, {
        metode,
        nominalDiterima: Number.isFinite(nilai) ? nilai : 0,
      })
    },
    onSuccess: (data) => {
      setHasilBayar(data)
      toast.success(
        data.kembalian > 0
          ? `Pembayaran berhasil. Kembalian ${formatRupiah(data.kembalian)}.`
          : "Pembayaran berhasil."
      )
      queryClient.invalidateQueries({ queryKey: ["kasir-detail", kodePesanan] })
      queryClient.invalidateQueries({ queryKey: ["kasir-pesanan"] })
    },
    onError: (e) => {
      toast.error(pesanError(e))
      query.refetch()
    },
  })

  const batal = useMutation({
    mutationFn: () => {
      if (!pesanan) throw new Error("Pesanan belum dimuat.")
      return batalkanPesananKasir(pesanan.id)
    },
    onSuccess: () => {
      toast.success("Pesanan dibatalkan.")
      setKonfirmasiBatal(false)
      setHasilBayar(null)
      queryClient.invalidateQueries({ queryKey: ["kasir-detail", kodePesanan] })
      queryClient.invalidateQueries({ queryKey: ["kasir-pesanan"] })
    },
    onError: (e) => {
      toast.error(pesanError(e))
      setKonfirmasiBatal(false)
    },
  })

  const nominalAngka = Number(nominal)
  const kembalianBantuan =
    metode === "TUNAI" && pesanan && Number.isFinite(nominalAngka) && nominalAngka > 0
      ? nominalAngka - pesanan.total
      : null

  if (query.isLoading) {
    return (
      <div>
        <PageHeader judul="Detail Pesanan" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    )
  }

  if (query.isError || !pesanan) {
    return (
      <div>
        <PageHeader judul="Detail Pesanan" />
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
        <div className="mt-4">
          <Button variant="outline" asChild>
            <Link to="/kasir/pesanan">Kembali ke Pesanan Masuk</Link>
          </Button>
        </div>
      </div>
    )
  }

  const bisaBayar = pesanan.status === "MENUNGGU_BAYAR"

  return (
    <div>
      <PageHeader
        judul={pesanan.kodePesanan}
        deskripsi={`Dibuat ${formatTanggalWaktu(pesanan.waktuDibuat)} WITA`}
        aksi={
          <>
            <StatusBadge status={pesanan.status} className="h-6 px-2.5 text-sm" />
            <Button variant="outline" asChild>
              <Link to="/kasir/pesanan">
                <ArrowLeft className="size-4" />
                Kembali
              </Link>
            </Button>
          </>
        }
      />

      {bisaBayar ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-status-menunggu-border bg-status-menunggu-bg px-3 py-2.5 text-sm text-status-menunggu">
          <span>Batas bayar {formatTanggalWaktu(pesanan.waktuBatasBayar)} WITA</span>
          <PenandaWaktu
            batasBayar={pesanan.waktuBatasBayar}
            waktuServer={pesanan.waktuServer}
            className="text-sm text-status-menunggu"
          />
        </div>
      ) : null}

      {hasilBayar ? (
        <div className="mb-4 flex flex-col gap-2 rounded-md border border-status-selesai-border bg-status-selesai-bg px-3 py-2.5 text-sm text-status-selesai sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4" />
            Pembayaran berhasil ({hasilBayar.metode}). Kembalian resmi{" "}
            {formatRupiah(hasilBayar.kembalian)}.
          </span>
          <Button size="sm" variant="outline" asChild>
            <Link to={`/struk/${pesanan.id}`}>
              <Printer className="size-3.5" />
              Cetak Struk
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Item Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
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
                  {pesanan.items.map((item) => (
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rincian Biaya</CardTitle>
            </CardHeader>
            <CardContent>
              <BarisBiaya label="Subtotal" nilai={formatRupiah(pesanan.subtotal)} />
              <BarisBiaya
                label="Diskon promo"
                keterangan={pesanan.kodePromo ? pesanan.kodePromo : undefined}
                nilai={`-${formatRupiah(pesanan.diskon)}`}
              />
              <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(pesanan.pajak)} />
              <Separator className="my-2" />
              <BarisBiaya label="Total" nilai={formatRupiah(pesanan.total)} tebal />
            </CardContent>
          </Card>

          {pesanan.pembayaran ? (
            <Card>
              <CardHeader>
                <CardTitle>Data Pembayaran</CardTitle>
              </CardHeader>
              <CardContent>
                <BarisBiaya label="Metode" nilai={pesanan.pembayaran.metode} />
                <BarisBiaya
                  label="Nominal diterima"
                  nilai={formatRupiah(pesanan.pembayaran.nominalDiterima)}
                />
                <BarisBiaya label="Kembalian" nilai={formatRupiah(pesanan.pembayaran.kembalian)} />
                <BarisBiaya
                  label="Waktu bayar"
                  nilai={`${formatTanggalWaktu(pesanan.pembayaran.waktuBayar)} WITA`}
                />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          {bisaBayar ? (
            <Card>
              <CardHeader>
                <CardTitle>Pembayaran</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label>Metode Pembayaran</Label>
                  <Tabs
                    value={metode}
                    onValueChange={(v) => {
                      const baru = v as MetodePembayaran
                      setMetode(baru)
                      if (baru === "TUNAI") setNominal("")
                    }}
                  >
                    <TabsList className="h-11 w-full">
                      <TabsTrigger value="TUNAI" className="h-full">
                        TUNAI
                      </TabsTrigger>
                      <TabsTrigger value="QRIS" className="h-full">
                        QRIS
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="nominal">
                    {metode === "TUNAI" ? "Nominal Diterima" : "Nominal QRIS (simulasi)"}
                  </Label>
                  <Input
                    id="nominal"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={metode === "QRIS" ? String(pesanan.total) : nominal}
                    readOnly={metode === "QRIS"}
                    onChange={(e) => setNominal(e.target.value)}
                    placeholder={metode === "TUNAI" ? "Contoh: 100000" : undefined}
                    className="tabular h-11 text-base"
                  />
                  {metode === "TUNAI" ? (
                    <p className="text-xs text-muted-foreground">
                      Kembalian (bantuan):{" "}
                      <span className="tabular font-medium text-foreground">
                        {kembalianBantuan !== null && kembalianBantuan >= 0
                          ? formatRupiah(kembalianBantuan)
                          : "-"}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Simulasi QRIS: nominal otomatis sama dengan total.
                    </p>
                  )}
                </div>

                <Button
                  size="lg"
                  className="h-12 w-full"
                  disabled={bayar.isPending}
                  onClick={() => bayar.mutate()}
                >
                  {bayar.isPending ? "Memproses..." : `Bayar ${formatRupiah(pesanan.total)}`}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {pesanan.status === "SELESAI" ? (
            <Card>
              <CardContent className="flex flex-col gap-3 pt-2">
                <p className="text-sm text-muted-foreground">
                  Pesanan sudah selesai dibayar. Struk dapat dicetak ulang.
                </p>
                <Button variant="outline" asChild>
                  <Link to={`/struk/${pesanan.id}`}>
                    <Printer className="size-4" />
                    Lihat Struk
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {pesanan.status === "DIBATALKAN" ? (
            <Card>
              <CardContent className="pt-2 text-sm text-muted-foreground">
                Pesanan ini sudah dibatalkan dan tidak dapat dibayar.
              </CardContent>
            </Card>
          ) : null}

          {bisaBayar ? (
            <Button
              variant="outline"
              size="lg"
              className="h-11 w-full"
              onClick={() => setKonfirmasiBatal(true)}
              disabled={batal.isPending || bayar.isPending}
            >
              <Ban className="size-4" />
              Batalkan Pesanan (Void)
            </Button>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={konfirmasiBatal}
        onOpenChange={setKonfirmasiBatal}
        judul="Batalkan pesanan (void)?"
        deskripsi={`Pesanan ${pesanan.kodePesanan} akan dibatalkan. Stok dan kuota promo dikembalikan.`}
        labelKonfirmasi="Ya, Batalkan"
        destruktif
        sedangProses={batal.isPending}
        onKonfirmasi={() => batal.mutate()}
      />
    </div>
  )
}
