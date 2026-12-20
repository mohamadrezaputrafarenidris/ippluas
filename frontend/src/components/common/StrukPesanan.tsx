import { StatusBadge } from "@/components/common/StatusBadge"
import { Card, CardContent } from "@/components/ui/card"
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

function GarisPutus() {
  return <div className="border-t border-dashed border-border" aria-hidden="true" />
}

/** Komponen struk kasir (format struk 80mm) dipakai halaman struk dan riwayat kasir. */
export function StrukPesanan({ struk, areaId }: { struk: Struk; areaId?: string }) {
  return (
    <Card id={areaId} className="mx-auto w-full max-w-[360px] rounded-xl border-border shadow-soft">
      <CardContent className="flex flex-col gap-3 px-5 font-mono text-xs leading-relaxed">
        <div className="text-center">
          <div className="text-sm font-semibold">RM SIDU</div>
          <div className="mt-1">Struk Pesanan</div>
        </div>
        <GarisPutus />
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
        <GarisPutus />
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
        <GarisPutus />
        <div>
          <Baris label="Subtotal" nilai={formatRupiah(struk.subtotal)} />
          <Baris
            label={`Diskon${struk.kodePromo ? ` (${struk.kodePromo})` : ""}`}
            nilai={struk.diskon > 0 ? `-${formatRupiah(struk.diskon)}` : formatRupiah(0)}
          />
          <Baris label="Pajak (10%)" nilai={formatRupiah(struk.pajak)} />
          <GarisPutus />
          <Baris label="TOTAL" nilai={formatRupiah(struk.total)} tebal />
        </div>
        <GarisPutus />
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
        <GarisPutus />
        <div className="text-center">Terima kasih telah berbelanja.</div>
      </CardContent>
    </Card>
  )
}
