import { Clock } from "lucide-react"
import { cn } from "cn"
import { AMBANG_HAMPIR_KEDALUWARSA_DETIK, useCountdown } from "@/hooks/useCountdown"
import { formatHitungMundur } from "@/lib/format"

export function HitungMundur({
  batasBayar,
  waktuServer,
  className,
  tampilkanHabis = true,
}: {
  batasBayar?: string | null
  waktuServer?: string | null
  className?: string
  tampilkanHabis?: boolean
}) {
  const sisa = useCountdown(batasBayar, waktuServer)
  if (sisa === null) return null
  if (sisa <= 0) {
    if (!tampilkanHabis) return null
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-status-batal", className)}>
        <Clock className="size-3.5" />
        Waktu habis
      </span>
    )
  }
  const hampir = sisa <= AMBANG_HAMPIR_KEDALUWARSA_DETIK
  return (
    <span
      className={cn(
        "tabular inline-flex items-center gap-1 text-xs font-medium",
        hampir ? "text-status-menunggu" : "text-muted-foreground",
        className
      )}
    >
      <Clock className="size-3.5" />
      {formatHitungMundur(sisa)}
    </span>
  )
}
