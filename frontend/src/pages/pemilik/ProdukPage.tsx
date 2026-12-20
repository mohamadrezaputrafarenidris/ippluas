import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Check, ImageUp, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import {
  buatProduk,
  daftarProduk,
  hapusFotoProduk,
  nonaktifkanProduk,
  ubahProduk,
  ubahStokProduk,
  unggahFotoProduk,
} from "@/api/produk"
import { pesanError } from "@/lib/error"
import { formatAngkaId, formatRupiah } from "@/lib/format"
import { useDebounce } from "@/hooks/useDebounce"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { FotoProduk } from "@/components/common/FotoProduk"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Produk } from "@/types"

const skema = z.object({
  kode: z.string().trim().min(1, "Kode wajib diisi.").max(50, "Kode maksimal 50 karakter."),
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(150, "Nama maksimal 150 karakter."),
  harga: z
    .number({ error: "Harga wajib diisi." })
    .int("Harga harus bilangan bulat.")
    .min(1, "Harga harus lebih dari 0."),
  stok: z
    .number({ error: "Stok wajib diisi." })
    .int("Stok harus bilangan bulat.")
    .min(0, "Stok tidak boleh negatif."),
})

type FormProduk = z.infer<typeof skema>

type Urutan = "kode-asc" | "nama-asc" | "harga-asc" | "harga-desc" | "stok-asc"

export default function ProdukPage() {
  useJudulHalaman("Produk")
  const queryClient = useQueryClient()

  const [cari, setCari] = useState("")
  const cariDebounced = useDebounce(cari, 250)
  const [urutan, setUrutan] = useState<Urutan>("kode-asc")
  const [dialogBuka, setDialogBuka] = useState(false)
  const [diedit, setDiedit] = useState<Produk | null>(null)
  const [nonaktifTarget, setNonaktifTarget] = useState<Produk | null>(null)
  const [editStokId, setEditStokId] = useState<number | null>(null)
  const [editStokNilai, setEditStokNilai] = useState("")
  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [fotoPreviewUrl, setFotoPreviewUrl] = useState<string | null>(null)
  const [hapusFotoSedang, setHapusFotoSedang] = useState(false)

  const query = useQuery({
    queryKey: ["produk", "pemilik"],
    queryFn: () => daftarProduk(),
  })

  const daftar = useMemo(() => {
    const kata = cariDebounced.trim().toLowerCase()
    const hasil = (query.data ?? []).filter(
      (p) =>
        kata === "" ||
        p.nama.toLowerCase().includes(kata) ||
        p.kode.toLowerCase().includes(kata)
    )
    return [...hasil].sort((a, b) => {
      if (urutan === "kode-asc") return a.kode.localeCompare(b.kode)
      if (urutan === "nama-asc") return a.nama.localeCompare(b.nama, "id")
      if (urutan === "harga-asc") return a.harga - b.harga
      if (urutan === "harga-desc") return b.harga - a.harga
      return a.stok - b.stok
    })
  }, [query.data, cariDebounced, urutan])

  const form = useForm<FormProduk>({
    resolver: zodResolver(skema),
    defaultValues: { kode: "", nama: "", harga: 0, stok: 0 },
  })

  const simpan = useMutation({
    mutationFn: async (nilai: FormProduk) => {
      const produk = diedit
        ? await ubahProduk(diedit.id, { ...nilai, aktif: diedit.aktif })
        : await buatProduk(nilai)
      if (fotoFile) {
        try {
          await unggahFotoProduk(produk.id, fotoFile)
          toast.success("Foto produk diunggah.")
        } catch (e) {
          toast.error(pesanError(e))
        }
      }
      return produk
    },
    onSuccess: (data) => {
      toast.success(diedit ? `Produk ${data.nama} diubah.` : `Produk ${data.nama} ditambahkan.`)
      resetFotoState()
      setDialogBuka(false)
      setDiedit(null)
      queryClient.invalidateQueries({ queryKey: ["produk"] })
    },
    onError: (e) => toast.error(pesanError(e)),
  })

  const ubahStatus = useMutation({
    mutationFn: (produk: Produk) =>
      produk.aktif
        ? nonaktifkanProduk(produk.id)
        : ubahProduk(produk.id, {
            kode: produk.kode,
            nama: produk.nama,
            harga: produk.harga,
            stok: produk.stok,
            aktif: true,
          }),
    onSuccess: (data) => {
      toast.success(data.aktif ? `Produk ${data.nama} diaktifkan.` : `Produk ${data.nama} dinonaktifkan.`)
      setNonaktifTarget(null)
      queryClient.invalidateQueries({ queryKey: ["produk"] })
    },
    onError: (e) => {
      toast.error(pesanError(e))
      setNonaktifTarget(null)
    },
  })

  const simpanStok = useMutation({
    mutationFn: ({ id, stok }: { id: number; stok: number }) => ubahStokProduk(id, stok),
    onSuccess: (data) => {
      toast.success(`Stok ${data.nama} diubah menjadi ${data.stok}.`)
      setEditStokId(null)
      setEditStokNilai("")
      queryClient.invalidateQueries({ queryKey: ["produk"] })
    },
    onError: (e) => toast.error(pesanError(e)),
  })

  const resetFotoState = () => {
    if (fotoPreviewUrl) URL.revokeObjectURL(fotoPreviewUrl)
    setFotoFile(null)
    setFotoPreviewUrl(null)
  }

  const bukaTambah = () => {
    setDiedit(null)
    resetFotoState()
    form.reset({ kode: "", nama: "", harga: 0, stok: 0 })
    setDialogBuka(true)
  }

  const bukaUbah = (produk: Produk) => {
    setDiedit(produk)
    resetFotoState()
    form.reset({ kode: produk.kode, nama: produk.nama, harga: produk.harga, stok: produk.stok })
    setDialogBuka(true)
  }

  const kirimStok = (produk: Produk) => {
    const nilai = Number(editStokNilai)
    if (!Number.isInteger(nilai) || nilai < 0) {
      toast.error("Stok harus bilangan bulat minimal 0.")
      return
    }
    simpanStok.mutate({ id: produk.id, stok: nilai })
  }

  const pilihFoto = (file: File | null) => {
    if (!file) return
    const tipeOk = ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    if (!tipeOk) {
      toast.error("FORMAT FOTO TIDAK VALID")
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("UKURAN FOTO MELEBIHI BATAS")
      return
    }
    if (fotoPreviewUrl) URL.revokeObjectURL(fotoPreviewUrl)
    setFotoFile(file)
    setFotoPreviewUrl(URL.createObjectURL(file))
  }

  const hapusFoto = async () => {
    if (!diedit || !diedit.fotoUrl) return
    setHapusFotoSedang(true)
    try {
      await hapusFotoProduk(diedit.id)
      setDiedit({ ...diedit, fotoUrl: null })
      toast.success("Foto produk dihapus.")
      queryClient.invalidateQueries({ queryKey: ["produk"] })
    } catch (e) {
      toast.error(pesanError(e))
    } finally {
      setHapusFotoSedang(false)
    }
  }

  const galat = form.formState.errors

  return (
    <div>
      <PageHeader
        judul="Produk"
        deskripsi="Kelola produk, harga, dan stok."
        aksi={
          <Button onClick={bukaTambah}>
            <Plus className="size-4" />
            Tambah Produk
          </Button>
        }
      />

      <Card className="mb-4">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="cari-produk">Cari nama atau kode</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="cari-produk"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari produk"
                className="pl-9"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5 md:w-48">
            <Label>Urutkan</Label>
            <Select value={urutan} onValueChange={(v) => setUrutan(v as Urutan)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kode-asc">Kode A-Z</SelectItem>
                <SelectItem value="nama-asc">Nama A-Z</SelectItem>
                <SelectItem value="harga-asc">Harga terendah</SelectItem>
                <SelectItem value="harga-desc">Harga tertinggi</SelectItem>
                <SelectItem value="stok-asc">Stok terendah</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {query.isLoading ? (
        <TableSkeleton kolom={7} />
      ) : query.isError ? (
        <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
      ) : daftar.length === 0 ? (
        <EmptyState
          pesan={cari.trim() !== "" ? "Produk tidak ditemukan." : "Belum ada produk."}
          aksi={
            cari.trim() !== "" ? (
              <Button variant="outline" size="sm" onClick={() => setCari("")}>
                Hapus Pencarian
              </Button>
            ) : (
              <Button size="sm" onClick={bukaTambah}>
                Tambah Produk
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
                  <TableHead>Foto</TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((produk) => (
                  <TableRow key={produk.id}>
                    <TableCell>
                      <FotoProduk
                        fotoUrl={produk.fotoUrl}
                        alt={produk.nama}
                        className="mx-auto size-12 rounded-lg"
                        ukuranIkon="size-4"
                        width={48}
                        height={48}
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{produk.kode}</TableCell>
                    <TableCell className="font-semibold">{produk.nama}</TableCell>
                    <TableCell className="tabular font-semibold">{formatRupiah(produk.harga)}</TableCell>
                    <TableCell>
                      {editStokId === produk.id ? (
                        <div className="flex items-center justify-center gap-1">
                          <Input
                            aria-label={`Stok baru ${produk.nama}`}
                            type="number"
                            min={0}
                            value={editStokNilai}
                            onChange={(e) => setEditStokNilai(e.target.value)}
                            className="tabular h-9 w-20 text-center"
                            autoFocus
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Simpan stok"
                            disabled={simpanStok.isPending}
                            onClick={() => kirimStok(produk)}
                          >
                            <Check className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Batal ubah stok"
                            disabled={simpanStok.isPending}
                            onClick={() => {
                              setEditStokId(null)
                              setEditStokNilai("")
                            }}
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1">
                          <span className="tabular">{formatAngkaId(produk.stok)}</span>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Ubah stok ${produk.nama}`}
                            onClick={() => {
                              setEditStokId(produk.id)
                              setEditStokNilai(String(produk.stok))
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          produk.aktif
                            ? "gap-1.5 border-status-selesai-border bg-status-selesai-bg text-status-selesai"
                            : "gap-1.5 border-border bg-nonaktif-bg text-nonaktif-fg"
                        }
                      >
                        <span
                          className={`size-1.5 rounded-full ${produk.aktif ? "bg-status-dot-selesai" : "bg-nonaktif-fg"}`}
                          aria-hidden="true"
                        />
                        {produk.aktif ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="outline" size="sm" className="h-9" onClick={() => bukaUbah(produk)}>
                          Ubah
                        </Button>
                        {produk.aktif ? (
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-9"
                            onClick={() => setNonaktifTarget(produk)}
                          >
                            Nonaktifkan
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-9"
                            disabled={ubahStatus.isPending}
                            onClick={() => ubahStatus.mutate(produk)}
                          >
                            Aktifkan
                          </Button>
                        )}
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
          if (!buka) {
            setDiedit(null)
            resetFotoState()
          }
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{diedit ? "Ubah Produk" : "Tambah Produk"}</DialogTitle>
            <DialogDescription>
              {diedit ? "Perbarui data produk lalu simpan." : "Isi data produk baru."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit((nilai) => simpan.mutate(nilai))}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="kode">Kode Produk</Label>
                <Input id="kode" placeholder="Contoh: KOPI-001" aria-invalid={!!galat.kode} {...form.register("kode")} />
                {galat.kode ? <p className="text-xs text-destructive">{galat.kode.message}</p> : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nama">Nama Produk</Label>
                <Input id="nama" placeholder="Contoh: Kopi" aria-invalid={!!galat.nama} {...form.register("nama")} />
                {galat.nama ? <p className="text-xs text-destructive">{galat.nama.message}</p> : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="harga">Harga (Rp)</Label>
                <Input
                  id="harga"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  aria-invalid={!!galat.harga}
                  {...form.register("harga", { valueAsNumber: true })}
                />
                {galat.harga ? <p className="text-xs text-destructive">{galat.harga.message}</p> : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="stok">Stok</Label>
                <Input
                  id="stok"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-invalid={!!galat.stok}
                  {...form.register("stok", { valueAsNumber: true })}
                />
                {galat.stok ? <p className="text-xs text-destructive">{galat.stok.message}</p> : null}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Foto Produk (opsional)</Label>
              <div className="flex items-center gap-3">
                <div className="size-20 overflow-hidden rounded-lg border border-border bg-surface-muted">
                  {fotoPreviewUrl ? (
                    <img
                      src={fotoPreviewUrl}
                      alt="Pratinjau foto"
                      className="size-full object-cover"
                    />
                  ) : diedit?.fotoUrl ? (
                    <FotoProduk fotoUrl={diedit.fotoUrl} alt={diedit.nama} className="size-full" ukuranIkon="size-5" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageUp className="size-5" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <Input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => pilihFoto(e.target.files?.[0] ?? null)}
                    className="h-11 text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    JPEG, PNG, atau WebP, maksimal 2 MB.
                  </p>
                </div>
              </div>
              {diedit?.fotoUrl ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  disabled={hapusFotoSedang || simpan.isPending}
                  onClick={hapusFoto}
                >
                  <Trash2 className="size-3.5" />
                  {hapusFotoSedang ? "Menghapus..." : "Hapus Foto"}
                </Button>
              ) : null}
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

      <ConfirmDialog
        open={!!nonaktifTarget}
        onOpenChange={(buka) => !buka && setNonaktifTarget(null)}
        judul="Nonaktifkan produk?"
        deskripsi={
          nonaktifTarget
            ? `Produk ${nonaktifTarget.nama} tidak akan tampil di katalog pelanggan dan kasir.`
            : ""
        }
        labelKonfirmasi="Ya, Nonaktifkan"
        destruktif
        sedangProses={ubahStatus.isPending}
        onKonfirmasi={() => {
          if (nonaktifTarget) ubahStatus.mutate(nonaktifTarget)
        }}
      />
    </div>
  )
}
