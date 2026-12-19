import { Link, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Printer } from "lucide-react"
import { ambilStruk } from "@/api/pesanan"
import { useAuth } from "@/context/AuthContext"
import { pesanError } from "@/lib/error"
import { formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { ErrorState } from "@/components/common/State"
import { StatusBadge } from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5">
      <span className={tebal ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={`tabular text-right ${tebal ? "font-semibold" : ""}`}>{nilai}</span>
    </div>
  )
}

export default function StrukPage() {
  useJudulHalaman("Struk Pesanan")
  const { id } = useParams<{ id: string }>()
  const { sesi } = useAuth()
  const pesananId = Number(id)

  const query = useQuery({
    queryKey: ["struk", pesananId],
    queryFn: () => ambilStruk(pesananId),
    enabled: Number.isFinite(pesananId) && pesananId > 0,
    retry: false,
  })

  const kembaliKe = sesi?.peran === "KASIR" ? "/kasir/pesanan" : "/pelanggan/riwayat"

  if (!Number.isFinite(pesananId) || pesananId <= 0) {
    return <ErrorState pesan="Pesanan tidak ditemukan." />
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" asChild>
          <Link to={kembaliKe}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          {sesi?.peran === "KASIR" && query.data ? (
            <Button variant="outline" asChild>
              <Link to={`/kasir/pesanan/${encodeURIComponent(query.data.kodePesanan)}`}>
                Detail Pesanan
              </Link>
            </Button>
          ) : null}
          <Button onClick={() => window.print()} disabled={!query.data}>
            <Printer className="size-4" />
            Cetak
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <Skeleton className="h-96 w-full rounded-lg" />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : query.data ? (
        <Card id="area-struk" className="rounded-lg">
          <CardContent className="flex flex-col gap-3 font-mono text-xs leading-relaxed">
            <div className="text-center">
              <div className="text-sm font-semibold">KASIR UMKM</div>
              <div className="mt-1">Struk Pesanan</div>
            </div>
            <Separator />
            <div>
              <Baris label="Kode Pesanan" nilai={query.data.kodePesanan} />
              <Baris label="Waktu Dibuat" nilai={`${formatTanggalWaktu(query.data.waktuDibuat)} WITA`} />
              <div className="flex items-center justify-between py-0.5">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={query.data.status} />
              </div>
              {query.data.status === "MENUNGGU_BAYAR" ? (
                <Baris
                  label="Batas Bayar"
                  nilai={`${formatTanggalWaktu(query.data.waktuBatasBayar)} WITA`}
                />
              ) : null}
            </div>
            <Separator />
            <div className="flex flex-col gap-1">
              {query.data.items.map((item) => (
                <div key={item.produkId}>
                  <div className="font-medium">{item.namaProduk ?? "-"}</div>
                  <Baris
                    label={`${item.jumlah} x ${formatRupiah(item.hargaSatuan)}`}
                    nilai={formatRupiah(item.subtotalBaris)}
                  />
                </div>
              ))}
            </div>
            <Separator />
            <div>
              <Baris label="Subtotal" nilai={formatRupiah(query.data.subtotal)} />
              <Baris
                label={`Diskon${query.data.kodePromo ? ` (${query.data.kodePromo})` : ""}`}
                nilai={query.data.diskon > 0 ? `-${formatRupiah(query.data.diskon)}` : formatRupiah(0)}
              />
              <Baris label="Pajak (10%)" nilai={formatRupiah(query.data.pajak)} />
              <Separator className="my-1" />
              <Baris label="TOTAL" nilai={formatRupiah(query.data.total)} tebal />
            </div>
            <Separator />
            {query.data.metodeBayar ? (
              <div>
                <Baris label="Metode Bayar" nilai={query.data.metodeBayar} />
                <Baris
                  label="Nominal Diterima"
                  nilai={formatRupiah(query.data.nominalDiterima ?? 0)}
                />
                <Baris label="Kembalian" nilai={formatRupiah(query.data.kembalian ?? 0)} />
                <Baris
                  label="Waktu Bayar"
                  nilai={
                    query.data.waktuBayar
                      ? `${formatTanggalWaktu(query.data.waktuBayar)} WITA`
                      : "-"
                  }
                />
                <Baris label="Kasir" nilai={query.data.namaKasir ?? "-"} />
              </div>
            ) : (
              <div className="text-center text-muted-foreground">Belum dibayar</div>
            )}
            <Separator />
            <div className="text-center">Terima kasih telah berbelanja.</div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
