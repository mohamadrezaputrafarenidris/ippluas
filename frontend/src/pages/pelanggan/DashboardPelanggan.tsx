import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Award, Clock, Receipt, ShoppingCart } from "lucide-react"
import { ambilProfil } from "@/api/auth"
import { daftarPesananSaya } from "@/api/pesanan"
import { useAuth } from "@/context/AuthContext"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { PageHeader } from "@/components/common/PageHeader"
import { StatusBadge } from "@/components/common/StatusBadge"
import { EmptyState, ErrorState } from "@/components/common/State"
import { KartuSkeleton } from "@/components/common/DataView"
import { HitungMundur } from "@/components/common/HitungMundur"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"

export default function DashboardPelanggan() {
  useJudulHalaman("Dashboard")
  const { sesi } = useAuth()

  const profil = useQuery({
    queryKey: ["profil"],
    queryFn: ambilProfil,
  })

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
            <Link to="/pelanggan/katalog">
              <ShoppingCart className="size-4" />
              Pesan Sekarang
            </Link>
          </Button>
        }
      />

      {profil.isLoading ? (
        <KartuSkeleton jumlah={3} />
      ) : profil.isError ? (
        <ErrorState pesan={pesanError(profil.error)} onCobaLagi={() => profil.refetch()} />
      ) : profil.data ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-muted-foreground">Total Poin</CardTitle>
              <Award className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="tabular text-2xl font-semibold">{profil.data.totalPoin ?? 0}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Tier {profil.data.tier ?? "-"} · Pengali x{profil.data.pengali ?? 1}
              </p>
            </CardContent>
          </Card>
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
                to="/pelanggan/poin"
                className="mt-1 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Lihat poin dan tier
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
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
                  <Link to="/pelanggan/katalog">Buka Katalog</Link>
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              {menunggu.map((p) => (
                <Card key={p.id}>
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{p.kodePesanan}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="tabular font-semibold">{formatRupiah(p.total)}</span>
                      <span className="text-muted-foreground">
                        Bayar sebelum {formatJamWita(p.waktuBatasBayar)} WITA
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <HitungMundur batasBayar={p.waktuBatasBayar} waktuServer={p.waktuServer} />
                      <Link
                        to="/pelanggan/riwayat"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                      >
                        Lihat Detail
                        <ArrowRight className="size-3.5" />
                      </Link>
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
                  <Link to="/pelanggan/katalog">Mulai Pesan</Link>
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
