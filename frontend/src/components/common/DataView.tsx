export function TableSkeleton({ kolom = 4, baris = 5 }: { kolom?: number; baris?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="h-10 border-b border-border bg-muted" />
      {Array.from({ length: baris }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-border px-4 py-3 last:border-0">
          {Array.from({ length: kolom }).map((_, j) => (
            <div key={j} className="h-4 flex-1 animate-pulse rounded bg-muted" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function KartuSkeleton({ jumlah = 3 }: { jumlah?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: jumlah }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-lg border border-border bg-card" />
      ))}
    </div>
  )
}

export function BarisBiaya({
  label,
  nilai,
  tebal = false,
  keterangan,
}: {
  label: string
  nilai: string
  tebal?: boolean
  keterangan?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <div>
        <span className={tebal ? "font-semibold" : "text-muted-foreground"}>{label}</span>
        {keterangan ? <span className="ml-1 text-xs text-muted-foreground">({keterangan})</span> : null}
      </div>
      <span className={`tabular text-right ${tebal ? "text-base font-semibold" : ""}`}>{nilai}</span>
    </div>
  )
}
