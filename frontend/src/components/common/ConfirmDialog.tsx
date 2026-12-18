import type { ReactNode } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function ConfirmDialog({
  open,
  onOpenChange,
  judul,
  deskripsi,
  labelKonfirmasi = "Ya, Lanjutkan",
  onKonfirmasi,
  sedangProses = false,
  destruktif = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  judul: string
  deskripsi?: ReactNode
  labelKonfirmasi?: string
  onKonfirmasi: () => void
  sedangProses?: boolean
  destruktif?: boolean
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{judul}</AlertDialogTitle>
          {deskripsi ? <AlertDialogDescription>{deskripsi}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={sedangProses}>Batal</AlertDialogCancel>
          <Button
            variant={destruktif ? "destructive" : "default"}
            onClick={onKonfirmasi}
            disabled={sedangProses}
          >
            {sedangProses ? "Memproses..." : labelKonfirmasi}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
