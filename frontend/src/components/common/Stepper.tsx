import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Stepper({
  nama,
  jumlah,
  maks,
  onKurang,
  onTambah,
}: {
  nama: string
  jumlah: number
  maks: number
  onKurang: () => void
  onTambah: () => void
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-lg bg-surface-muted">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-r-none sm:size-9"
        aria-label={`Kurangi jumlah ${nama}`}
        disabled={jumlah <= 1}
        onClick={onKurang}
      >
        <Minus className="size-4" />
      </Button>
      <span
        className="tabular flex h-11 w-8 items-center justify-center text-sm font-semibold sm:h-9"
        aria-label={`Jumlah ${nama}`}
      >
        {jumlah}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-l-none sm:size-9"
        aria-label={`Tambah jumlah ${nama}`}
        disabled={jumlah >= maks}
        onClick={onTambah}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  )
}
