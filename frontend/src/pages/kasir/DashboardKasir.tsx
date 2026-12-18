import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CheckCircle2, Clock } from "lucide-react"
import { ambilProfil } from "@/api/auth"
import { daftarPesananKasir } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggal } from "@/lib/format"
import { tanggalWitaDariServer } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { KartuSkeleton } from "@/components/common/DataView"
import { PenandaWaktu } from "@/components/common/PenandaWaktu"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardKasir() {
  useJudulHalaman("Dashboard Kasir")

  const profil = useQuery({ queryKey: ["profil"], queryFn: ambilProfil })
  const tanggalHariIni = profil.data ? tanggalWitaDariServer(profil.data.waktuServer) : undefined

  const menunggu = useQuery({
    queryKey: ["kasir-pesanan", "MENUNGGU_BAYAR"],
    queryFn: () => daftarPesananKasir("MENUNGGU_BAYAR"),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const selesaiHariIni = useQuery({
    queryKey: ["kasir-pesanan", "SELESAI", tanggalHariIni],
    queryFn: () => daftarPesananKasir("SELESAI", tanggalHariIni),
    enabled: !!tanggalHariIni,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const daftarMenunggu = menunggu.data ?? []

  return (
    <div>
      <PageHeader
        judul="Dashboard Kasir"
        deskripsi="Pantau pesanan masuk dan pembayaran hari ini."
        aksi={
          <Button asChild>
            <Link to="/kasir/pesanan">Pesanan Masuk</Link>
          </Button>
        }
      />

      {menunggu.isLoading || profil.isLoading ? (
        <KartuSkeleton jumlah={2} />
      ) : menunggu.isError || profil.isError ? (
        <ErrorState
          pesan={pesanError(menunggu.error ?? profil.error)}
          onCobaLagi={() => {
            menunggu.refetch()
            profil.refetch()
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-muted-foreground">Pesanan Menunggu Pembayaran</CardTitle>
              <Clock className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="tabular text-2xl font-semibold">{daftarMenunggu.length}</div>
              <p className="mt-1 text-xs text-muted-foreground">Perlu diproses di kasir.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-muted-foreground">Pesanan Selesai Hari Ini</CardTitle>
              <CheckCircle2 className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="tabular text-2xl font-semibold">
                {selesaiHariIni.isLoading || !tanggalHariIni ? "-" : (selesaiHariIni.data?.length ?? 0)}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {tanggalHariIni ? `Tanggal ${formatTanggal(tanggalHariIni)} WITA` : "Memuat tanggal server..."}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2>Pesanan Menunggu Pembayaran</h2>
          <Link
            to="/kasir/pesanan"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Lihat Semua
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {menunggu.isLoading ? (
          <Skeleton className="h-36 w-full rounded-lg" />
        ) : menunggu.isError ? (
          <ErrorState pesan={pesanError(menunggu.error)} onCobaLagi={() => menunggu.refetch()} />
        ) : daftarMenunggu.length === 0 ? (
          <EmptyState
            pesan="Belum ada pesanan yang menunggu pembayaran."
            aksi={
              <Button variant="outline" size="sm" onClick={() => menunggu.refetch()}>
                Muat Ulang
              </Button>
            }
          />
        ) : (
          <Card>
            <CardContent className="flex flex-col divide-y divide-border p-0">
              {daftarMenunggu.slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  to={`/kasir/pesanan/${encodeURIComponent(p.kodePesanan)}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.kodePesanan}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>Masuk {formatJamWita(p.waktuDibuat)} WITA</span>
                      <PenandaWaktu batasBayar={p.waktuBatasBayar} waktuServer={p.waktuServer} />
                    </div>
                  </div>
                  <span className="tabular shrink-0 text-sm font-semibold">{formatRupiah(p.total)}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}
