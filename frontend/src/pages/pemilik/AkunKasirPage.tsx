import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { buatKasir, daftarKasir, ubahAktifKasir } from "@/api/kasir"
import { pesanError } from "@/lib/error"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { TableSkeleton } from "@/components/common/DataView"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { UserResponse } from "@/types"

const skema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama maksimal 100 karakter."),
  username: z.string().trim().min(1, "Username wajib diisi.").max(50, "Username maksimal 50 karakter."),
  password: z.string().min(8, "Password minimal 8 karakter."),
})

type FormKasir = z.infer<typeof skema>

export default function AkunKasirPage() {
  useJudulHalaman("Akun Kasir")
  const queryClient = useQueryClient()
  const [dialogBuka, setDialogBuka] = useState(false)
  const [targetNonaktif, setTargetNonaktif] = useState<UserResponse | null>(null)

  const query = useQuery({
    queryKey: ["akun-kasir"],
    queryFn: daftarKasir,
  })

  const form = useForm<FormKasir>({
    resolver: zodResolver(skema),
    defaultValues: { nama: "", username: "", password: "" },
  })

  const buat = useMutation({
    mutationFn: (nilai: FormKasir) => buatKasir(nilai.username, nilai.password, nilai.nama),
    onSuccess: (data) => {
      toast.success(`Akun kasir ${data.username} dibuat.`)
      setDialogBuka(false)
      form.reset({ nama: "", username: "", password: "" })
      queryClient.invalidateQueries({ queryKey: ["akun-kasir"] })
    },
    onError: (e) => toast.error(pesanError(e)),
  })

  const ubahAktif = useMutation({
    mutationFn: ({ id, aktif }: { id: number; aktif: boolean }) => ubahAktifKasir(id, aktif),
    onSuccess: (data) => {
      toast.success(
        data.aktif ? `Akun ${data.username} diaktifkan.` : `Akun ${data.username} dinonaktifkan.`
      )
      setTargetNonaktif(null)
      queryClient.invalidateQueries({ queryKey: ["akun-kasir"] })
    },
    onError: (e) => {
      toast.error(pesanError(e))
      setTargetNonaktif(null)
    },
  })

  const galat = form.formState.errors
  const daftar = query.data ?? []

  return (
    <div>
      <PageHeader
        judul="Akun Kasir"
        deskripsi="Kelola akun kasir yang dapat login ke aplikasi."
        aksi={
          <Button
            onClick={() => {
              form.reset({ nama: "", username: "", password: "" })
              setDialogBuka(true)
            }}
          >
            <Plus className="size-4" />
            Tambah Kasir
          </Button>
        }
      />

      {query.isLoading ? (
        <TableSkeleton kolom={4} />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan="Belum ada akun kasir."
          aksi={
            <Button size="sm" onClick={() => setDialogBuka(true)}>
              Tambah Kasir
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden py-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((kasir) => (
                  <TableRow key={kasir.id}>
                    <TableCell className="font-semibold">{kasir.nama}</TableCell>
                    <TableCell>{kasir.username}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          kasir.aktif
                            ? "gap-1.5 border-status-selesai-border bg-status-selesai-bg text-status-selesai"
                            : "gap-1.5 border-border bg-nonaktif-bg text-nonaktif-fg"
                        }
                      >
                        <span
                          className={`size-1.5 rounded-full ${kasir.aktif ? "bg-status-dot-selesai" : "bg-nonaktif-fg"}`}
                          aria-hidden="true"
                        />
                        {kasir.aktif ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {kasir.aktif ? (
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-9"
                          onClick={() => setTargetNonaktif(kasir)}
                        >
                          Nonaktifkan
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9"
                          disabled={ubahAktif.isPending}
                          onClick={() => ubahAktif.mutate({ id: kasir.id, aktif: true })}
                        >
                          Aktifkan
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogBuka} onOpenChange={setDialogBuka}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Akun Kasir</DialogTitle>
            <DialogDescription>Akun kasir baru dapat langsung login.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit((nilai) => buat.mutate(nilai))}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nama">Nama</Label>
              <Input
                id="nama"
                placeholder="Contoh: Rudi Kasir"
                aria-invalid={!!galat.nama}
                {...form.register("nama")}
              />
              {galat.nama ? <p className="text-xs text-destructive">{galat.nama.message}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Contoh: kasir2"
                aria-invalid={!!galat.username}
                {...form.register("username")}
              />
              {galat.username ? (
                <p className="text-xs text-destructive">{galat.username.message}</p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                aria-invalid={!!galat.password}
                {...form.register("password")}
              />
              {galat.password ? (
                <p className="text-xs text-destructive">{galat.password.message}</p>
              ) : null}
            </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogBuka(false)}
                disabled={buat.isPending}
              >
                Batal
              </Button>
              <Button type="submit" disabled={buat.isPending}>
                {buat.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!targetNonaktif}
        onOpenChange={(buka) => !buka && setTargetNonaktif(null)}
        judul="Nonaktifkan akun kasir?"
        deskripsi={
          targetNonaktif
            ? `Akun ${targetNonaktif.username} tidak dapat login dan token lamanya tidak berlaku lagi.`
            : ""
        }
        labelKonfirmasi="Ya, Nonaktifkan"
        destruktif
        sedangProses={ubahAktif.isPending}
        onKonfirmasi={() => {
          if (targetNonaktif) ubahAktif.mutate({ id: targetNonaktif.id, aktif: false })
        }}
      />
    </div>
  )
}
