import { StatusBadge } from "@/components/common/StatusBadge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { formatRupiah, formatTanggalWaktu } from "@/lib/format"
import type { Struk } from "@/types"

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5">
      <span className={tebal ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={`tabular text-right ${tebal ? "font-semibold" : ""}`}>{nilai}</span>
    </div>
  )
}

/** Komponen struk kasir (format struk 80mm) dipakai halaman struk dan riwayat kasir. */
export function StrukPesanan({ struk, areaId }: { struk: Struk; areaId?: string }) {
  return (
    <Card id={areaId} className="rounded-lg">
      <CardContent className="flex flex-col gap-3 font-mono text-xs leading-relaxed">
        <div className="text-center">
          <div className="text-sm font-semibold">RM SIDU</div>
          <div className="mt-1">Struk Pesanan</div>
        </div>
        <Separator />
        <div>
          <Baris label="Kode Pesanan" nilai={struk.kodePesanan} />
          <Baris label="Waktu Dibuat" nilai={`${formatTanggalWaktu(struk.waktuDibuat)} WITA`} />
          <div className="flex items-center justify-between py-0.5">
            <span className="text-muted-foreground">Status</span>
            <StatusBadge status={struk.status} />
          </div>
          {struk.status === "MENUNGGU_BAYAR" ? (
            <Baris label="Batas Bayar" nilai={`${formatTanggalWaktu(struk.waktuBatasBayar)} WITA`} />
          ) : null}
        </div>
        <Separator />
        <div className="flex flex-col gap-1">
          {struk.items.map((item) => (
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
          <Baris label="Subtotal" nilai={formatRupiah(struk.subtotal)} />
          <Baris
            label={`Diskon${struk.kodePromo ? ` (${struk.kodePromo})` : ""}`}
            nilai={struk.diskon > 0 ? `-${formatRupiah(struk.diskon)}` : formatRupiah(0)}
          />
          <Baris label="Pajak (10%)" nilai={formatRupiah(struk.pajak)} />
          <Separator className="my-1" />
          <Baris label="TOTAL" nilai={formatRupiah(struk.total)} tebal />
        </div>
        <Separator />
        {struk.metodeBayar ? (
          <div>
            <Baris label="Metode Bayar" nilai={struk.metodeBayar} />
            <Baris label="Nominal Diterima" nilai={formatRupiah(struk.nominalDiterima ?? 0)} />
            <Baris label="Kembalian" nilai={formatRupiah(struk.kembalian ?? 0)} />
            <Baris
              label="Waktu Bayar"
              nilai={struk.waktuBayar ? `${formatTanggalWaktu(struk.waktuBayar)} WITA` : "-"}
            />
            <Baris label="Kasir" nilai={struk.namaKasir ?? "-"} />
          </div>
        ) : (
          <div className="text-center text-muted-foreground">Belum dibayar</div>
        )}
        <Separator />
        <div className="text-center">Terima kasih telah berbelanja.</div>
      </CardContent>
    </Card>
  )
}
