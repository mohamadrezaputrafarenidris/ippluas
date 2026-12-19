import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Clock, Receipt } from "lucide-react"
import { daftarPesananSaya } from "@/api/pesanan"
import { useAuth } from "@/context/AuthContext"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { PageHeader } from "@/components/common/PageHeader"
import { StatusBadge } from "@/components/common/StatusBadge"
import { EmptyState, ErrorState } from "@/components/common/State"
import { HitungMundur } from "@/components/common/HitungMundur"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"

export default function DashboardPelanggan() {
  useJudulHalaman("Dashboard")
  const { sesi } = useAuth()

  const pesanan = useQuery({
    queryKey: ["pesanan-saya"],
    queryFn: daftarPesananSaya,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const daftar = pesanan.data ?? []
  const menunggu = daftar.filter((p) => p.status === "MENUNGGU_BAYAR")
  const terbaru = daftar.slice(0, 5)

  return (
    <div>
      <PageHeader
        judul={`Halo, ${sesi?.nama ?? ""}`}
        deskripsi="Ringkasan akun dan pesanan Anda."
        aksi={
          <Button asChild>
            <Link to="/pelanggan/pesan">Pesan Sekarang</Link>
          </Button>
        }
      />

      {pesanan.isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : pesanan.isError ? (
        <ErrorState pesan={pesanError(pesanan.error)} onCobaLagi={() => pesanan.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-muted-foreground">Menunggu Pembayaran</CardTitle>
              <Clock className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="tabular text-2xl font-semibold">{menunggu.length}</div>
              <p className="mt-1 text-xs text-muted-foreground">Bayar di kasir sebelum 30 menit.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-muted-foreground">Total Pesanan</CardTitle>
              <Receipt className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="tabular text-2xl font-semibold">{daftar.length}</div>
              <Link
                to="/pelanggan/riwayat"
                className="mt-1 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Lihat riwayat
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-8">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2>Menunggu Pembayaran</h2>
          </div>
          {pesanan.isLoading ? (
            <Skeleton className="h-28 w-full rounded-lg" />
          ) : pesanan.isError ? (
            <ErrorState pesan={pesanError(pesanan.error)} onCobaLagi={() => pesanan.refetch()} />
          ) : menunggu.length === 0 ? (
            <EmptyState
              pesan="Tidak ada pesanan yang menunggu pembayaran."
              aksi={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/pelanggan/pesan">Buat Pesanan</Link>
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              {menunggu.map((p) => (
                <Card key={p.id}>
                  <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{p.kodePesanan}</span>
                      <span className="tabular text-sm font-semibold">{formatRupiah(p.total)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        Batas bayar {formatJamWita(p.waktuBatasBayar)} WITA
                      </span>
                      <HitungMundur batasBayar={p.waktuBatasBayar} waktuServer={p.waktuServer} />
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/pelanggan/riwayat" state={{ detailId: p.id }}>
                          Detail
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2>Pesanan Terbaru</h2>
            <Link
              to="/pelanggan/riwayat"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>
          {pesanan.isLoading ? (
            <Skeleton className="h-40 w-full rounded-lg" />
          ) : pesanan.isError ? (
            <ErrorState pesan={pesanError(pesanan.error)} onCobaLagi={() => pesanan.refetch()} />
          ) : terbaru.length === 0 ? (
            <EmptyState
              pesan="Belum ada pesanan."
              aksi={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/pelanggan/pesan">Buat Pesanan</Link>
                </Button>
              }
            />
          ) : (
            <Card>
              <CardContent className="flex flex-col divide-y divide-border p-0">
                {terbaru.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{p.kodePesanan}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatTanggalWaktu(p.waktuDibuat)} WITA
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="tabular text-sm font-medium">{formatRupiah(p.total)}</span>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  )
}
