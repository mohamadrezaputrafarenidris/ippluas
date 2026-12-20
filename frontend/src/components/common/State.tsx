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
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-4 py-10 text-center">
      <div className="inline-flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
        {ikon ?? <Inbox className="size-5" />}
      </div>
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
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive-border bg-destructive-soft px-4 py-8 text-center">
      <div className="inline-flex size-11 items-center justify-center rounded-lg bg-white/60 text-destructive">
        <AlertCircle className="size-5" />
      </div>
      <p className="text-sm font-medium text-destructive">{pesan}</p>
      {onCobaLagi ? (
        <Button variant="outline" size="sm" onClick={onCobaLagi}>
          <RefreshCw className="size-3.5" />
          Coba Lagi
        </Button>
      ) : null}
    </div>
  )
}
