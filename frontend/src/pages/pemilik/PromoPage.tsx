import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { buatPromo, daftarPromo, ubahPromo } from "@/api/promo"
import { pesanError } from "@/lib/error"
import { formatAngkaId, formatRupiah, formatTanggal } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { TableSkeleton } from "@/components/common/DataView"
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
import type { Promo } from "@/types"

const skema = z
  .object({
    kode: z.string().trim().min(1, "Kode wajib diisi.").max(50, "Kode maksimal 50 karakter."),
    persen: z
      .number({ error: "Persen wajib diisi." })
      .int("Persen harus bilangan bulat.")
      .min(1, "Persen minimal 1.")
      .max(100, "Persen maksimal 100."),
    minimalBelanja: z
      .number({ error: "Minimal belanja wajib diisi." })
      .int("Minimal belanja harus bilangan bulat.")
      .min(0, "Minimal belanja tidak boleh negatif."),
    kuota: z
      .number({ error: "Kuota wajib diisi." })
      .int("Kuota harus bilangan bulat.")
      .min(0, "Kuota tidak boleh negatif."),
    tanggalMulai: z.string().min(1, "Tanggal mulai wajib diisi."),
    tanggalAkhir: z.string().min(1, "Tanggal akhir wajib diisi."),
  })
  .refine((nilai) => nilai.tanggalAkhir >= nilai.tanggalMulai, {
    path: ["tanggalAkhir"],
    message: "Tanggal akhir tidak boleh sebelum tanggal mulai.",
  })

type FormPromo = z.infer<typeof skema>

export default function PromoPage() {
  useJudulHalaman("Promo")
  const queryClient = useQueryClient()
  const [cari, setCari] = useState("")
  const [dialogBuka, setDialogBuka] = useState(false)
  const [diedit, setDiedit] = useState<Promo | null>(null)

  const query = useQuery({
    queryKey: ["promo"],
    queryFn: daftarPromo,
  })

  const daftar = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    const semua = query.data ?? []
    if (!kata) return semua
    return semua.filter((p) => p.kode.toLowerCase().includes(kata))
  }, [query.data, cari])

  const form = useForm<FormPromo>({
    resolver: zodResolver(skema),
    defaultValues: {
      kode: "",
      persen: 10,
      minimalBelanja: 0,
      kuota: 10,
      tanggalMulai: "",
      tanggalAkhir: "",
    },
  })

  const simpan = useMutation({
    mutationFn: (nilai: FormPromo) => {
      if (diedit) {
        return ubahPromo(diedit.id, { ...nilai, aktif: diedit.aktif })
      }
      return buatPromo({ ...nilai, aktif: true })
    },
    onSuccess: (data) => {
      toast.success(diedit ? `Promo ${data.kode} diubah.` : `Promo ${data.kode} ditambahkan.`)
      setDialogBuka(false)
      setDiedit(null)
      queryClient.invalidateQueries({ queryKey: ["promo"] })
    },
    onError: (e) => toast.error(pesanError(e)),
  })

  const ubahAktif = useMutation({
    mutationFn: (promo: Promo) =>
      ubahPromo(promo.id, {
        kode: promo.kode,
        persen: promo.persen,
        minimalBelanja: promo.minimalBelanja,
        kuota: promo.kuota,
        tanggalMulai: promo.tanggalMulai,
        tanggalAkhir: promo.tanggalAkhir,
        aktif: !promo.aktif,
      }),
    onSuccess: (data) => {
      toast.success(data.aktif ? `Promo ${data.kode} diaktifkan.` : `Promo ${data.kode} dinonaktifkan.`)
      queryClient.invalidateQueries({ queryKey: ["promo"] })
    },
    onError: (e) => toast.error(pesanError(e)),
  })

  const bukaTambah = () => {
    setDiedit(null)
    form.reset({
      kode: "",
      persen: 10,
      minimalBelanja: 0,
      kuota: 10,
      tanggalMulai: "",
      tanggalAkhir: "",
    })
    setDialogBuka(true)
  }

  const bukaUbah = (promo: Promo) => {
    setDiedit(promo)
    form.reset({
      kode: promo.kode,
      persen: promo.persen,
      minimalBelanja: promo.minimalBelanja,
      kuota: promo.kuota,
      tanggalMulai: promo.tanggalMulai,
      tanggalAkhir: promo.tanggalAkhir,
    })
    setDialogBuka(true)
  }

  const galat = form.formState.errors

  return (
    <div>
      <PageHeader
        judul="Promo"
        deskripsi="Kelola kode promo, kuota, dan periode berlaku."
        aksi={
          <Button onClick={bukaTambah}>
            <Plus className="size-4" />
            Tambah Promo
          </Button>
        }
      />

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex max-w-md flex-col gap-1.5">
            <Label htmlFor="cari-promo">Cari kode promo</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="cari-promo"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Contoh: HEMAT"
                className="pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {query.isLoading ? (
        <TableSkeleton kolom={6} />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan={cari.trim() !== "" ? "Promo tidak ditemukan." : "Belum ada promo."}
          aksi={
            cari.trim() !== "" ? (
              <Button variant="outline" size="sm" onClick={() => setCari("")}>
                Hapus Pencarian
              </Button>
            ) : (
              <Button size="sm" onClick={bukaTambah}>
                Tambah Promo
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden py-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Diskon</TableHead>
                  <TableHead>Minimal Belanja</TableHead>
                  <TableHead>Kuota Terpakai</TableHead>
                  <TableHead>Periode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((promo) => (
                  <TableRow key={promo.id}>
                    <TableCell className="font-semibold text-primary">{promo.kode}</TableCell>
                    <TableCell className="tabular">{promo.persen}%</TableCell>
                    <TableCell className="tabular">
                      {formatRupiah(promo.minimalBelanja)}
                    </TableCell>
                    <TableCell className="tabular">
                      {formatAngkaId(promo.kuotaTerpakai)} / {formatAngkaId(promo.kuota)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatTanggal(promo.tanggalMulai)} - {formatTanggal(promo.tanggalAkhir)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          promo.aktif
                            ? "gap-1.5 border-status-selesai-border bg-status-selesai-bg text-status-selesai"
                            : "gap-1.5 border-border bg-nonaktif-bg text-nonaktif-fg"
                        }
                      >
                        <span
                          className={`size-1.5 rounded-full ${promo.aktif ? "bg-status-dot-selesai" : "bg-nonaktif-fg"}`}
                          aria-hidden="true"
                        />
                        {promo.aktif ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="outline" size="sm" className="h-9" onClick={() => bukaUbah(promo)}>
                          Ubah
                        </Button>
                        <Button
                          variant={promo.aktif ? "destructive" : "outline"}
                          size="sm"
                          className="h-9"
                          disabled={ubahAktif.isPending}
                          onClick={() => ubahAktif.mutate(promo)}
                        >
                          {promo.aktif ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={dialogBuka}
        onOpenChange={(buka) => {
          setDialogBuka(buka)
          if (!buka) setDiedit(null)
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{diedit ? "Ubah Promo" : "Tambah Promo"}</DialogTitle>
            <DialogDescription>
              {diedit
                ? "Kuota terpakai tidak berubah saat promo diubah."
                : "Isi data promo baru."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit((nilai) => simpan.mutate(nilai))}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="kode">Kode Promo</Label>
              <Input
                id="kode"
                placeholder="Contoh: HEMAT10"
                className="uppercase"
                aria-invalid={!!galat.kode}
                {...form.register("kode")}
              />
              {galat.kode ? <p className="text-xs text-destructive">{galat.kode.message}</p> : null}
            </div>
            <div className="contents">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="persen">Diskon (%)</Label>
                <Input
                  id="persen"
                  type="number"
                  min={1}
                  max={100}
                  inputMode="numeric"
                  aria-invalid={!!galat.persen}
                  {...form.register("persen", { valueAsNumber: true })}
                />
                {galat.persen ? <p className="text-xs text-destructive">{galat.persen.message}</p> : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="minimalBelanja">Minimal (Rp)</Label>
                <Input
                  id="minimalBelanja"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-invalid={!!galat.minimalBelanja}
                  {...form.register("minimalBelanja", { valueAsNumber: true })}
                />
                {galat.minimalBelanja ? (
                  <p className="text-xs text-destructive">{galat.minimalBelanja.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="kuota">Kuota</Label>
                <Input
                  id="kuota"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-invalid={!!galat.kuota}
                  {...form.register("kuota", { valueAsNumber: true })}
                />
                {galat.kuota ? <p className="text-xs text-destructive">{galat.kuota.message}</p> : null}
              </div>
            </div>
            <div className="contents">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tanggalMulai">Tanggal Mulai</Label>
                <Input
                  id="tanggalMulai"
                  type="date"
                  aria-invalid={!!galat.tanggalMulai}
                  {...form.register("tanggalMulai")}
                />
                {galat.tanggalMulai ? (
                  <p className="text-xs text-destructive">{galat.tanggalMulai.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tanggalAkhir">Tanggal Akhir</Label>
                <Input
                  id="tanggalAkhir"
                  type="date"
                  aria-invalid={!!galat.tanggalAkhir}
                  {...form.register("tanggalAkhir")}
                />
                {galat.tanggalAkhir ? (
                  <p className="text-xs text-destructive">{galat.tanggalAkhir.message}</p>
                ) : null}
              </div>
            </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogBuka(false)}
                disabled={simpan.isPending}
              >
                Batal
              </Button>
              <Button type="submit" disabled={simpan.isPending}>
                {simpan.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
