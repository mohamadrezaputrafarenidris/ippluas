import { type FormEvent } from "react"
import { Loader2, ReceiptText, ShoppingBag, Ticket, Trash2, X } from "lucide-react"
import { FotoProduk } from "@/components/common/FotoProduk"
import { BarisBiaya } from "@/components/common/DataView"
import { Stepper } from "@/components/common/Stepper"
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
  onReset?: () => void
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

export function PanelPesanan({
  items,
  totalUnit,
  onUbahJumlah,
  onHapus,
  onReset,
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
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>Pesanan Anda</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="tabular h-6 px-2.5 text-xs">
              {totalUnit} item
            </Badge>
            {onReset && items.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-destructive hover:bg-destructive-soft"
                onClick={onReset}
              >
                Reset
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border px-3 py-6 text-center">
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
                  <div key={item.produkId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <FotoProduk
                      fotoUrl={item.fotoUrl}
                      alt={item.nama}
                      className="size-12 shrink-0 rounded-lg bg-surface-muted"
                      ukuranIkon="size-4"
                      width={48}
                      height={48}
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{item.nama}</div>
                          <div className="tabular text-xs text-muted-foreground">
                            {formatRupiah(item.harga)}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="-mt-1 -mr-2 size-9 shrink-0 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                          aria-label={`Hapus ${item.nama}`}
                          onClick={() => onHapus(item.produkId)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <Stepper
                          nama={item.nama}
                          jumlah={item.jumlah}
                          maks={maks}
                          onKurang={() => onUbahJumlah(item.produkId, item.jumlah - 1)}
                          onTambah={() => onUbahJumlah(item.produkId, item.jumlah + 1)}
                        />
                        <span className="tabular text-sm font-semibold">
                          {formatRupiah(item.harga * item.jumlah)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Ticket className="size-4" aria-hidden="true" />
          </span>
          <CardTitle>Kode Promo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={terapkan} className="flex flex-col gap-1.5">
            <Label htmlFor="kode-promo" className="text-xs">
              Kode Promo (opsional)
            </Label>
            <div className="flex gap-2">
              <Input
                id="kode-promo"
                value={inputPromo}
                onChange={(e) => onInputPromoChange(e.target.value.toUpperCase())}
                placeholder="Contoh: HEMAT10"
                className="uppercase"
                autoComplete="off"
              />
              <Button
                type="submit"
                variant="outline"
                className="shrink-0"
                disabled={inputPromo.trim() === ""}
              >
                Terapkan
              </Button>
            </div>
            {promoValid && kodePromoAktif !== "" ? (
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-transparent bg-status-info-bg px-2.5 py-1 text-xs font-medium text-status-info">
                  Promo {kodePromoAktif} diterapkan
                </span>
                <Button type="button" variant="ghost" size="sm" className="h-8 px-2" onClick={onHapusPromo}>
                  <X className="size-3.5" />
                  Hapus
                </Button>
              </div>
            ) : null}
            {promoJadiTidakBerlaku && pesanPromo ? (
              <div
                role="alert"
                className="mt-1 flex flex-col gap-2 rounded-lg border border-status-menunggu-border bg-status-menunggu-bg px-3 py-2 text-xs text-status-menunggu"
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <ReceiptText className="size-4" aria-hidden="true" />
          </span>
          <CardTitle>Ringkasan</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {galatDasar ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2 text-sm text-destructive"
            >
              {galatDasar}
            </div>
          ) : hasil ? (
            <div>
              <BarisBiaya label="Subtotal" nilai={formatRupiah(hasil.subtotal)} />
              <BarisBiaya
                label="Diskon grosir"
                nilai={hasil.diskonGrosir > 0 ? `-${formatRupiah(hasil.diskonGrosir)}` : formatRupiah(0)}
              />
              <BarisBiaya
                label="Diskon promo"
                nilai={hasil.diskonPromo > 0 ? `-${formatRupiah(hasil.diskonPromo)}` : formatRupiah(0)}
              />
              <BarisBiaya label="Pajak" keterangan="10%" nilai={formatRupiah(hasil.pajak)} />
              <Separator className="my-3" />
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Total Tagihan
              </div>
              <div className="font-heading tabular mt-1 text-[26px] leading-tight font-bold text-primary">
                {formatRupiah(hasil.total)}
              </div>
            </div>
          ) : items.length > 0 && !menghitung ? (
            <p className="text-xs text-muted-foreground">
              Tambahkan item untuk melihat rincian biaya.
            </p>
          ) : items.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Ringkasan biaya akan tampil setelah Anda memilih menu.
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
              className="rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2 text-sm text-destructive"
            >
              {galatBuat}
            </div>
          ) : null}

          <Button type="button" className="h-11 w-full" disabled={!bisaBuat} onClick={onBuat}>
            <ShoppingBag className="size-4" />
            {sedangBuat ? "Membuat pesanan..." : "Buat Pesanan"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
