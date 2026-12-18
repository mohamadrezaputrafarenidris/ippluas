import type { ReactNode } from "react"
import { AlertCircle, Inbox, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function EmptyState({
  pesan,
  aksi,
  ikon,
}: {
  pesan: string
  aksi?: ReactNode
  ikon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-4 py-10 text-center">
      <div className="text-muted-foreground">{ikon ?? <Inbox className="size-6" />}</div>
      <p className="text-sm text-muted-foreground">{pesan}</p>
      {aksi}
    </div>
  )
}

export function ErrorState({
  pesan,
  onCobaLagi,
}: {
  pesan: string
  onCobaLagi?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-status-batal-border bg-status-batal-bg px-4 py-8 text-center">
      <AlertCircle className="size-5 text-status-batal" />
      <p className="text-sm font-medium text-status-batal">{pesan}</p>
      {onCobaLagi ? (
        <Button variant="outline" size="sm" onClick={onCobaLagi}>
          <RefreshCw className="size-3.5" />
          Coba Lagi
        </Button>
      ) : null}
    </div>
  )
}
