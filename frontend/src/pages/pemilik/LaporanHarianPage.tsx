import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ambilProfil } from "@/api/auth"
import { laporanHarian } from "@/api/laporan"
import { pesanError } from "@/lib/error"
import { formatAngkaId, formatRupiah, formatTanggal, tanggalWitaDariServer } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { KartuSkeleton, TableSkeleton } from "@/components/common/DataView"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function LaporanHarianPage() {
  useJudulHalaman("Laporan Harian")
  const [tanggal, setTanggal] = useState("")
  const [sudahDiisi, setSudahDiisi] = useState(false)

  const profil = useQuery({ queryKey: ["profil"], queryFn: ambilProfil })

  useEffect(() => {
    if (!sudahDiisi && profil.data?.waktuServer) {
      setTanggal(tanggalWitaDariServer(profil.data.waktuServer))
      setSudahDiisi(true)
    }
  }, [profil.data, sudahDiisi])

  const laporan = useQuery({
    queryKey: ["laporan-harian", tanggal],
    queryFn: () => laporanHarian(tanggal),
    enabled: tanggal !== "",
    retry: false,
  })

  const tanggalValid = tanggal !== ""

  return (
    <div>
      <PageHeader judul="Laporan Harian" deskripsi="Rekap pesanan selesai yang dibayar pada tanggal tertentu (WITA)." />

      <Card className="mb-6 max-w-sm">
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tanggal-laporan">Tanggal</Label>
            <Input
              id="tanggal-laporan"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </div>
          {tanggalValid ? (
            <p className="text-xs text-muted-foreground">
              Menampilkan {formatTanggal(tanggal)}. Pesanan dibatalkan dan menunggu bayar tidak dihitung.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {!tanggalValid || profil.isLoading ? (
        <KartuSkeleton jumlah={2} />
      ) : laporan.isLoading ? (
        <>
          <KartuSkeleton jumlah={2} />
          <div className="mt-6">
            <TableSkeleton kolom={4} baris={4} />
          </div>
        </>
      ) : laporan.isError ? (
        <ErrorState pesan={pesanError(laporan.error)} onCobaLagi={() => laporan.refetch()} />
      ) : laporan.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent>
                <div className="text-[13px] font-medium text-muted-foreground">Jumlah Pesanan Selesai</div>
                <div className="font-heading tabular text-[26px] leading-tight font-bold text-primary">
                  {formatAngkaId(laporan.data.jumlahPesananSelesai)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <div className="text-[13px] font-medium text-muted-foreground">Total Pendapatan</div>
                <div className="font-heading tabular text-[26px] leading-tight font-bold text-primary">
                  {formatRupiah(laporan.data.totalPendapatan)}
                </div>
              </CardContent>
            </Card>
          </div>

          <section className="mt-6">
            <h2 className="mb-3">Rincian per Produk</h2>
            {laporan.data.rincian.length === 0 ? (
              <EmptyState
                pesan="Tidak ada pesanan selesai pada tanggal ini."
                aksi={
                  <Button variant="outline" size="sm" onClick={() => laporan.refetch()}>
                    Muat Ulang
                  </Button>
                }
              />
            ) : (
              <Card className="overflow-hidden py-0">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kode</TableHead>
                        <TableHead>Produk</TableHead>
                        <TableHead>Jumlah Terjual</TableHead>
                        <TableHead>Total Penjualan</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {laporan.data.rincian.map((r) => (
                        <TableRow key={r.produkId}>
                          <TableCell className="text-xs text-muted-foreground">{r.kodeProduk ?? "-"}</TableCell>
                          <TableCell className="font-semibold">{r.namaProduk ?? "-"}</TableCell>
                          <TableCell className="tabular">
                            {formatAngkaId(r.jumlahTerjual)}
                          </TableCell>
                          <TableCell className="tabular font-semibold">
                            {formatRupiah(r.totalPenjualan)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              Total penjualan produk dihitung dari subtotal baris setelah diskon grosir, sebelum promo dan pajak.
            </p>
          </section>
        </>
      ) : null}
    </div>
  )
}
