import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { pratinjauPesanan } from "@/api/pesanan"
import { useKeranjang } from "@/context/KeranjangContext"
import { pesanError } from "@/lib/error"
import { formatRupiah } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState } from "@/components/common/State"
import { BarisBiaya } from "@/components/common/DataView"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { Pratinjau } from "@/types"

export default function KeranjangPage() {
  useJudulHalaman("Keranjang")
  const navigate = useNavigate()
  const keranjang = useKeranjang()
  const [hasil, setHasil] = useState<Pratinjau | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  useEffect(() => {
    setHasil(null)
    setGalat(null)
  }, [keranjang.items, keranjang.kodePromo])

  const hitung = useMutation({
    mutationFn: () =>
      pratinjauPesanan({
        items: keranjang.items.map((item) => ({ produkId: item.produkId, jumlah: item.jumlah })),
        kodePromo: keranjang.kodePromo.trim() === "" ? null : keranjang.kodePromo.trim(),
      }),
    onSuccess: (data) => {
      setHasil(data)
      setGalat(null)
      toast.success("Perhitungan diperbarui.")
    },
    onError: (e) => {
      const pesan = pesanError(e)
      setHasil(null)
      setGalat(pesan)
      toast.error(pesan)
    },
  })

  const ubahJumlah = (produkId: number, jumlah: number) => {
    const pesan = keranjang.ubahJumlah(produkId, jumlah)
    if (pesan) toast.error(pesan)
  }

  return (
    <div>
      <PageHeader judul="Keranjang" deskripsi="Atur jumlah item lalu hitung total melalui server." />

      {keranjang.items.length === 0 ? (
        <EmptyState
          pesan="Keranjang masih kosong."
          aksi={
            <Button asChild>
              <Link to="/pelanggan/katalog">Lihat Katalog</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <Card>
            <CardHeader>
              <CardTitle>Item ({keranjang.jumlahBaris} baris, maksimal 10)</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col divide-y divide-border">
                {keranjang.items.map((item) => {
                  const maks = Math.min(10, item.stok)
                  return (
                    <div
                      key={item.produkId}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{item.nama}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.kode} · {formatRupiah(item.harga)} · Stok {item.stok}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-md border border-input">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-r-none"
                            aria-label={`Kurangi jumlah ${item.nama}`}
                            disabled={item.jumlah <= 1}
                            onClick={() => ubahJumlah(item.produkId, item.jumlah - 1)}
                          >
                            <Minus className="size-3.5" />
                          </Button>
                          <input
                            aria-label={`Jumlah ${item.nama}`}
                            type="number"
                            min={1}
                            max={maks}
                            value={item.jumlah}
                            onChange={(e) => ubahJumlah(item.produkId, Number(e.target.value))}
                            className="tabular h-9 w-12 border-x border-input bg-card text-center text-sm outline-none"
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-l-none"
                            aria-label={`Tambah jumlah ${item.nama}`}
                            disabled={item.jumlah >= maks}
                            onClick={() => ubahJumlah(item.produkId, item.jumlah + 1)}
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${item.nama}`}
                          onClick={() => {
                            keranjang.hapus(item.produkId)
                            toast.success(`${item.nama} dihapus dari keranjang.`)
                          }}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle>Ringkasan Biaya</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="kode-promo">Kode Promo (opsional)</Label>
                <Input
                  id="kode-promo"
                  value={keranjang.kodePromo}
                  onChange={(e) => keranjang.aturKodePromo(e.target.value)}
                  placeholder="Contoh: HEMAT10"
                  className="uppercase"
                />
              </div>
              <Button onClick={() => hitung.mutate()} disabled={hitung.isPending}>
                {hitung.isPending ? "Menghitung..." : "Hitung"}
              </Button>

              {galat ? (
                <div className="rounded-md border border-status-batal-border bg-status-batal-bg px-3 py-2 text-sm text-status-batal">
                  {galat}
                </div>
              ) : null}

              {hasil ? (
                <div>
                  <Separator className="mb-2" />
                  <BarisBiaya label="Subtotal" nilai={formatRupiah(hasil.subtotal)} />
                  <BarisBiaya label="Diskon grosir" nilai={`-${formatRupiah(hasil.diskonGrosir)}`} />
                  <BarisBiaya label="Diskon promo" nilai={`-${formatRupiah(hasil.diskonPromo)}`} />
                  <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(hasil.pajak)} />
                  <Separator className="my-2" />
                  <BarisBiaya label="Total" nilai={formatRupiah(hasil.total)} tebal />
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Tekan Hitung untuk melihat rincian biaya dari server.
                </p>
              )}

              <Button
                variant="outline"
                disabled={!hasil || hitung.isPending}
                onClick={() => navigate("/pelanggan/checkout")}
              >
                Lanjut ke Checkout
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
