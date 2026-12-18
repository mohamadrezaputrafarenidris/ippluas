import { useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import { CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { buatPesanan, pratinjauPesanan } from "@/api/pesanan"
import { useKeranjang } from "@/context/KeranjangContext"
import { pesanError } from "@/lib/error"
import { formatJamWita, formatRupiah, formatTanggalWaktu } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { BarisBiaya, KartuSkeleton } from "@/components/common/DataView"
import { HitungMundur } from "@/components/common/HitungMundur"
import { StatusBadge } from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Pesanan } from "@/types"

export default function CheckoutPage() {
  useJudulHalaman("Checkout")
  const keranjang = useKeranjang()
  const [selesai, setSelesai] = useState<Pesanan | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  const payload = {
    items: keranjang.items.map((item) => ({ produkId: item.produkId, jumlah: item.jumlah })),
    kodePromo: keranjang.kodePromo.trim() === "" ? null : keranjang.kodePromo.trim(),
  }

  const pratinjau = useQuery({
    queryKey: ["pratinjau-checkout", payload],
    queryFn: () => pratinjauPesanan(payload),
    enabled: keranjang.items.length > 0 && !selesai,
    retry: false,
  })

  const buat = useMutation({
    mutationFn: () => buatPesanan(payload),
    onSuccess: (data) => {
      setSelesai(data)
      setGalat(null)
      keranjang.kosongkan()
      keranjang.aturKodePromo("")
      toast.success("Pesanan berhasil dibuat.")
    },
    onError: (e) => {
      const pesan = pesanError(e)
      setGalat(pesan)
      toast.error(pesan)
    },
  })

  if (selesai) {
    return (
      <div>
        <PageHeader judul="Checkout" />
        <Card className="mx-auto max-w-lg">
          <CardContent className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle2 className="size-10 text-status-selesai" />
            <div>
              <h2>Pesanan Berhasil Dibuat</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tunjukkan kode pesanan ini ke kasir untuk membayar.
              </p>
            </div>
            <div className="w-full rounded-md border border-border bg-muted px-4 py-3">
              <div className="text-xs text-muted-foreground">Kode Pesanan</div>
              <div className="tabular text-lg font-semibold tracking-wide">{selesai.kodePesanan}</div>
              <div className="mt-1">
                <StatusBadge status={selesai.status} />
              </div>
            </div>
            <div className="w-full text-left">
              <BarisBiaya label="Total Bayar" nilai={formatRupiah(selesai.total)} tebal />
              <p className="mt-1 text-sm text-muted-foreground">
                Batas waktu bayar: {formatTanggalWaktu(selesai.waktuBatasBayar)} WITA (
                {formatJamWita(selesai.waktuBatasBayar)})
              </p>
              <div className="mt-1">
                <HitungMundur
                  batasBayar={selesai.waktuBatasBayar}
                  waktuServer={selesai.waktuServer}
                />
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button asChild className="flex-1">
                <Link to="/pelanggan/riwayat">Lihat Riwayat</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/pelanggan/katalog">Pesan Lagi</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (keranjang.items.length === 0) {
    return (
      <div>
        <PageHeader judul="Checkout" />
        <EmptyState
          pesan="Keranjang masih kosong."
          aksi={
            <Button asChild>
              <Link to="/pelanggan/katalog">Lihat Katalog</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        judul="Checkout"
        deskripsi="Periksa kembali pesanan sebelum membuat pesanan."
        aksi={
          <Button variant="outline" asChild>
            <Link to="/pelanggan/keranjang">Kembali ke Keranjang</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Item Pesanan</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col divide-y divide-border">
              {keranjang.items.map((item) => (
                <div key={item.produkId} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{item.nama}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.kode} · {formatRupiah(item.harga)} × {item.jumlah}
                    </div>
                  </div>
                  <span className="tabular text-sm font-medium">{item.jumlah} unit</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Konfirmasi</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {keranjang.kodePromo.trim() !== "" ? (
              <div className="text-sm">
                Kode promo:{" "}
                <span className="font-medium uppercase">{keranjang.kodePromo.trim()}</span>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">Tanpa kode promo.</div>
            )}

            {pratinjau.isLoading ? (
              <KartuSkeleton jumlah={1} />
            ) : pratinjau.isError ? (
              <ErrorState
                pesan={pesanError(pratinjau.error)}
                onCobaLagi={() => pratinjau.refetch()}
              />
            ) : pratinjau.data ? (
              <div>
                <Separator className="mb-2" />
                <BarisBiaya label="Subtotal" nilai={formatRupiah(pratinjau.data.subtotal)} />
                <BarisBiaya
                  label="Diskon grosir"
                  nilai={`-${formatRupiah(pratinjau.data.diskonGrosir)}`}
                />
                <BarisBiaya
                  label="Diskon promo"
                  nilai={`-${formatRupiah(pratinjau.data.diskonPromo)}`}
                />
                <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(pratinjau.data.pajak)} />
                <Separator className="my-2" />
                <BarisBiaya label="Total" nilai={formatRupiah(pratinjau.data.total)} tebal />
              </div>
            ) : null}

            {galat ? (
              <div className="rounded-md border border-status-batal-border bg-status-batal-bg px-3 py-2 text-sm text-status-batal">
                {galat}
              </div>
            ) : null}

            <Button
              onClick={() => buat.mutate()}
              disabled={buat.isPending || pratinjau.isLoading || pratinjau.isError}
            >
              {buat.isPending ? "Membuat pesanan..." : "Buat Pesanan"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Setelah pesanan dibuat, bayar di kasir dalam 30 menit.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
