import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { RefreshCw, Search } from "lucide-react"
import { daftarPesananKasir } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { TableSkeleton } from "@/components/common/DataView"
import { PenandaWaktu } from "@/components/common/PenandaWaktu"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function PesananMasukPage() {
  useJudulHalaman("Pesanan Masuk")
  const navigate = useNavigate()
  const [cari, setCari] = useState("")

  const query = useQuery({
    queryKey: ["kasir-pesanan", "MENUNGGU_BAYAR"],
    queryFn: () => daftarPesananKasir("MENUNGGU_BAYAR"),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const daftar = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    const semua = query.data ?? []
    if (!kata) return semua
    return semua.filter((p) => p.kodePesanan.toLowerCase().includes(kata))
  }, [query.data, cari])

  return (
    <div>
      <PageHeader
        judul="Pesanan Masuk"
        deskripsi="Diperbarui otomatis setiap 10 detik saat tab aktif."
        aksi={
          <Button variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}>
            <RefreshCw className={query.isFetching ? "size-4 animate-spin" : "size-4"} />
            Muat Ulang
          </Button>
        }
      />

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex max-w-md flex-col gap-1.5">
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
        </CardContent>
      </Card>

      {query.isLoading ? (
        <TableSkeleton kolom={5} />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan={
            cari.trim() !== ""
              ? "Pesanan dengan kode tersebut tidak ditemukan."
              : "Belum ada pesanan yang menunggu pembayaran."
          }
          aksi={
            cari.trim() !== "" ? (
              <Button variant="outline" size="sm" onClick={() => setCari("")}>
                Hapus Pencarian
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                Muat Ulang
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
                  <TableHead>Waktu Masuk</TableHead>
                  <TableHead>Sisa Waktu Bayar</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((p) => (
                  <TableRow
                    key={p.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/kasir/pesanan/${encodeURIComponent(p.kodePesanan)}`)}
                  >
                    <TableCell className="font-semibold text-primary">{p.kodePesanan}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatJamWita(p.waktuDibuat)} WITA
                    </TableCell>
                    <TableCell>
                      <PenandaWaktu batasBayar={p.waktuBatasBayar} waktuServer={p.waktuServer} />
                    </TableCell>
                    <TableCell className="tabular font-semibold">{formatRupiah(p.total)}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        className="h-9"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/kasir/pesanan/${encodeURIComponent(p.kodePesanan)}`)
                        }}
                      >
                        Proses
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
