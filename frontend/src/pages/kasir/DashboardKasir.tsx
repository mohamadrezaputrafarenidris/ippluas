import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, CheckCircle2, Clock, ReceiptText } from "lucide-react"
import { ambilProfil } from "@/api/auth"
import { daftarPesananKasir } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggal, tanggalWitaDariServer } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { KartuSkeleton } from "@/components/common/DataView"
import { PenandaWaktu } from "@/components/common/PenandaWaktu"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
          <Button asChild className="h-11">
            <Link to="/kasir/pesanan">
              <ReceiptText className="size-4" />
              Pesanan Masuk
            </Link>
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
            <CardContent className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <div>
                <div className="text-[13px] font-medium text-muted-foreground">Pesanan Menunggu Pembayaran</div>
                <div className="font-heading tabular text-[26px] leading-tight font-bold text-primary">
                  {daftarMenunggu.length}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Perlu diproses di kasir.</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <div className="text-[13px] font-medium text-muted-foreground">Pesanan Selesai Hari Ini</div>
                <div className="font-heading tabular text-[26px] leading-tight font-bold text-primary">
                  {selesaiHariIni.isLoading || !tanggalHariIni ? "-" : (selesaiHariIni.data?.length ?? 0)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tanggalHariIni ? `Tanggal ${formatTanggal(tanggalHariIni)} WITA` : "Memuat tanggal server..."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2>Pesanan Menunggu Pembayaran</h2>
          <Link
            to="/kasir/pesanan"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            Lihat Semua
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {menunggu.isLoading ? (
          <Skeleton className="h-36 w-full rounded-xl" />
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
          <Card className="overflow-hidden py-0">
            <CardContent className="flex flex-col divide-y divide-border p-0">
              {daftarMenunggu.slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  to={`/kasir/pesanan/${encodeURIComponent(p.kodePesanan)}`}
                  className="flex items-center justify-between gap-3 px-5 py-4 transition-colors duration-150 hover:bg-surface-muted/50"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-primary">{p.kodePesanan}</div>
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
