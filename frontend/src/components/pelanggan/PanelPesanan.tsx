import { type FormEvent } from "react"
import { Loader2, Minus, Plus, Trash2, X } from "lucide-react"
import { FotoProduk } from "@/components/common/FotoProduk"
import { BarisBiaya } from "@/components/common/DataView"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { formatRupiah } from "@/lib/format"
import type { ItemKeranjang, Pratinjau } from "@/types"

const MAKS_JUMLAH = 10

export interface PanelPesananProps {
  items: ItemKeranjang[]
  totalUnit: number
  onUbahJumlah: (produkId: number, jumlah: number) => void
  onHapus: (produkId: number) => void
  inputPromo: string
  onInputPromoChange: (nilai: string) => void
  onTerapkanPromo: () => void
  onHapusPromo: () => void
  kodePromoAktif: string
  promoValid: boolean
  pesanPromo: string | null
  promoJadiTidakBerlaku: boolean
  hasil: Pratinjau | undefined
  galatDasar: string | null
  menghitung: boolean
  bisaBuat: boolean
  sedangBuat: boolean
  galatBuat: string | null
  onBuat: () => void
}

function Stepper({
  nama,
  jumlah,
  maks,
  onKurang,
  onTambah,
}: {
  nama: string
  jumlah: number
  maks: number
  onKurang: () => void
  onTambah: () => void
}) {
  return (
    <div className="flex shrink-0 items-center rounded-md border border-input bg-card">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-r-none"
        aria-label={`Kurangi jumlah ${nama}`}
        disabled={jumlah <= 1}
        onClick={onKurang}
      >
        <Minus className="size-4" />
      </Button>
      <span className="tabular flex h-11 w-9 items-center justify-center border-x border-input text-sm font-medium">
        {jumlah}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-l-none"
        aria-label={`Tambah jumlah ${nama}`}
        disabled={jumlah >= maks}
        onClick={onTambah}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  )
}

export function PanelPesanan({
  items,
  totalUnit,
  onUbahJumlah,
  onHapus,
  inputPromo,
  onInputPromoChange,
  onTerapkanPromo,
  onHapusPromo,
  kodePromoAktif,
  promoValid,
  pesanPromo,
  promoJadiTidakBerlaku,
  hasil,
  galatDasar,
  menghitung,
  bisaBuat,
  sedangBuat,
  galatBuat,
  onBuat,
}: PanelPesananProps) {
  const terapkan = (e: FormEvent) => {
    e.preventDefault()
    onTerapkanPromo()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>Pesanan Anda</CardTitle>
        <Badge variant="secondary" className="tabular h-6 px-2.5 text-xs">
          {totalUnit} item
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {items.length === 0 ? (
          <div className="rounded-md border border-dashed border-border px-3 py-6 text-center">
            <p className="text-sm font-medium">Belum ada pesanan.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Pilih menu di sebelah kiri untuk mulai memesan.
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {items.map((item) => {
              const maks = Math.min(MAKS_JUMLAH, item.stok)
              return (
                <div key={item.produkId} className="flex gap-3 py-3 first:pt-0">
                  <FotoProduk
                    fotoUrl={item.fotoUrl}
                    alt={item.nama}
                    className="size-12 shrink-0 rounded-md border border-border"
                    ukuranIkon="size-4"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{item.nama}</div>
                        <div className="tabular text-xs text-muted-foreground">
                          {formatRupiah(item.harga)}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-mt-1 -mr-2 size-11 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Hapus ${item.nama}`}
                        onClick={() => onHapus(item.produkId)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                    <Stepper
                      nama={item.nama}
                      jumlah={item.jumlah}
                      maks={maks}
                      onKurang={() => onUbahJumlah(item.produkId, item.jumlah - 1)}
                      onTambah={() => onUbahJumlah(item.produkId, item.jumlah + 1)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <form onSubmit={terapkan} className="flex flex-col gap-1.5">
          <Label htmlFor="kode-promo">Kode Promo (opsional)</Label>
          <div className="flex gap-2">
            <Input
              id="kode-promo"
              value={inputPromo}
              onChange={(e) => onInputPromoChange(e.target.value.toUpperCase())}
              placeholder="Contoh: HEMAT10"
              className="h-11 uppercase"
              autoComplete="off"
            />
            <Button
              type="submit"
              variant="outline"
              className="h-11 shrink-0"
              disabled={inputPromo.trim() === ""}
            >
              Terapkan
            </Button>
          </div>
          {promoValid && kodePromoAktif !== "" ? (
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-soft-foreground">
                Promo {kodePromoAktif} diterapkan
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={onHapusPromo}>
                <X className="size-3.5" />
                Hapus
              </Button>
            </div>
          ) : null}
          {promoJadiTidakBerlaku && pesanPromo ? (
            <div
              role="alert"
              className="mt-1 flex flex-col gap-2 rounded-md border border-status-menunggu-border bg-status-menunggu-bg px-3 py-2 text-xs text-status-menunggu"
            >
              <span>Promo tidak berlaku: {pesanPromo}</span>
              <div>
                <Button type="button" variant="outline" size="sm" onClick={onHapusPromo}>
                  Hapus promo
                </Button>
              </div>
            </div>
          ) : pesanPromo ? (
            <p role="alert" className="text-xs font-medium text-status-batal">
              {pesanPromo}
            </p>
          ) : null}
        </form>

        <Separator />

        {galatDasar ? (
          <div
            role="alert"
            className="rounded-md border border-status-batal-border bg-status-batal-bg px-3 py-2 text-sm text-status-batal"
          >
            {galatDasar}
          </div>
        ) : hasil ? (
          <div>
            <BarisBiaya
              label="Subtotal (setelah diskon grosir)"
              nilai={formatRupiah(hasil.subtotal)}
            />
            {hasil.diskonGrosir > 0 ? (
              <BarisBiaya label="Diskon grosir" nilai={`-${formatRupiah(hasil.diskonGrosir)}`} />
            ) : null}
            {hasil.diskonPromo > 0 ? (
              <BarisBiaya label="Diskon promo" nilai={`-${formatRupiah(hasil.diskonPromo)}`} />
            ) : null}
            <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(hasil.pajak)} />
            <Separator className="my-2" />
            <BarisBiaya label="Total bayar" nilai={formatRupiah(hasil.total)} tebal />
          </div>
        ) : items.length > 0 && !menghitung ? (
          <p className="text-xs text-muted-foreground">
            Tambahkan item untuk melihat rincian biaya.
          </p>
        ) : null}

        {menghitung ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            Menghitung...
          </p>
        ) : null}

        {galatBuat ? (
          <div
            role="alert"
            className="rounded-md border border-status-batal-border bg-status-batal-bg px-3 py-2 text-sm text-status-batal"
          >
            {galatBuat}
          </div>
        ) : null}

        <Button type="button" className="h-11 w-full" disabled={!bisaBuat} onClick={onBuat}>
          {sedangBuat ? "Membuat pesanan..." : "Buat Pesanan"}
        </Button>
      </CardContent>
    </Card>
  )
}
