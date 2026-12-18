import { cn } from "cn"
import { AMBANG_HAMPIR_KEDALUWARSA_DETIK, useCountdown } from "@/hooks/useCountdown"
import { formatHitungMundur } from "@/lib/format"

/** Penanda waktu bayar untuk baris pesanan: hitung mundur + label hampir kedaluwarsa. */
export function PenandaWaktu({
  batasBayar,
  waktuServer,
  className,
}: {
  batasBayar: string
  waktuServer: string
  className?: string
}) {
  const sisa = useCountdown(batasBayar, waktuServer)
  if (sisa === null) return null
  if (sisa <= 0) {
    return (
      <span className={cn("text-xs font-medium text-status-batal", className)}>Kedaluwarsa</span>
    )
  }
  const hampir = sisa <= AMBANG_HAMPIR_KEDALUWARSA_DETIK
  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 text-xs font-medium",
        hampir ? "text-status-menunggu" : "text-muted-foreground",
        className
      )}
    >
      <span className="tabular">{formatHitungMundur(sisa)}</span>
      {hampir ? (
        <span className="inline-flex h-5 items-center rounded-full border border-status-menunggu-border bg-status-menunggu-bg px-2 text-[11px] font-medium text-status-menunggu">
          Hampir kedaluwarsa
        </span>
      ) : null}
    </span>
  )
}
