import { cn } from "cn"
import type { StatusPesanan } from "@/types"

const GAYA: Record<StatusPesanan, string> = {
  SELESAI: "border-status-selesai-border bg-status-selesai-bg text-status-selesai",
  MENUNGGU_BAYAR: "border-status-menunggu-border bg-status-menunggu-bg text-status-menunggu",
  DIBATALKAN: "border-status-batal-border bg-status-batal-bg text-status-batal",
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
        "inline-flex h-5 items-center rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        GAYA[status],
        className
      )}
    >
      {LABEL[status]}
    </span>
  )
}
