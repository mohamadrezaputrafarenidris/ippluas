import { cn } from "cn"
import type { StatusPesanan } from "@/types"

const GAYA: Record<StatusPesanan, string> = {
  SELESAI: "border-status-selesai-border bg-status-selesai-bg text-status-selesai",
  MENUNGGU_BAYAR: "border-status-menunggu-border bg-status-menunggu-bg text-status-menunggu",
  DIBATALKAN: "border-status-batal-border bg-status-batal-bg text-status-batal",
}

const TITIK: Record<StatusPesanan, string> = {
  SELESAI: "bg-status-dot-selesai",
  MENUNGGU_BAYAR: "bg-status-dot-menunggu",
  DIBATALKAN: "bg-status-dot-batal",
}

const LABEL: Record<StatusPesanan, string> = {
  SELESAI: "Selesai",
  MENUNGGU_BAYAR: "Menunggu Bayar",
  DIBATALKAN: "Dibatalkan",
}

export function StatusBadge({ status, className }: { status: StatusPesanan; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap",
        GAYA[status],
        className
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", TITIK[status])} aria-hidden="true" />
      {LABEL[status]}
    </span>
  )
}
