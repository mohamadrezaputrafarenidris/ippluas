import { Link, Navigate, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { Store } from "lucide-react"
import { toast } from "sonner"
import { register as apiRegister } from "@/api/auth"
import { useAuth, pathDashboard } from "@/context/AuthContext"
import { pesanError } from "@/lib/error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"

const skema = z
  .object({
    nama: z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama maksimal 100 karakter."),
    username: z.string().trim().min(1, "Username wajib diisi.").max(50, "Username maksimal 50 karakter."),
    password: z.string().min(8, "Password minimal 8 karakter."),
    konfirmasi: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((nilai) => nilai.password === nilai.konfirmasi, {
    path: ["konfirmasi"],
    message: "Konfirmasi password tidak sama.",
  })

type FormDaftar = z.infer<typeof skema>

export default function RegisterPage() {
  useJudulHalaman("Daftar")
  const { sesi } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [proses, setProses] = useState(false)

  const form = useForm<FormDaftar>({
    resolver: zodResolver(skema),
    defaultValues: { nama: "", username: "", password: "", konfirmasi: "" },
  })

  if (sesi) {
    return <Navigate to={pathDashboard(sesi.peran)} replace />
  }

  const kirim = form.handleSubmit(async (nilai) => {
    setError(null)
    setProses(true)
    try {
      await apiRegister(nilai.username, nilai.password, nilai.nama)
      toast.success("Pendaftaran berhasil. Silakan masuk.")
      navigate("/login", { replace: true })
    } catch (e) {
      const pesan = pesanError(e)
      setError(pesan)
      toast.error(pesan)
    } finally {
      setProses(false)
    }
  })

  const galat = form.formState.errors

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
            <Store className="size-6" aria-hidden="true" />
          </span>
          <div>
            <div className="font-heading text-xl font-bold">RM SIDU</div>
            <div className="text-[11px] font-semibold tracking-wider text-primary uppercase">Rumah Makan</div>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Daftar Pelanggan</CardTitle>
            <CardDescription>Buat akun untuk mulai memesan.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nama">Nama</Label>
                <Input
                  id="nama"
                  autoComplete="name"
                  placeholder="Nama lengkap"
                  aria-invalid={!!galat.nama}
                  {...form.register("nama")}
                />
                {galat.nama ? <p className="text-xs text-destructive">{galat.nama.message}</p> : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="Username"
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
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="konfirmasi">Konfirmasi Password</Label>
                <Input
                  id="konfirmasi"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Ulangi password"
                  aria-invalid={!!galat.konfirmasi}
                  {...form.register("konfirmasi")}
                />
                {galat.konfirmasi ? (
                  <p className="text-xs text-destructive">{galat.konfirmasi.message}</p>
                ) : null}
              </div>
              {error ? (
                <div className="rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              ) : null}
              <Button type="submit" className="h-11 w-full" disabled={proses}>
                {proses ? "Memproses..." : "Daftar"}
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Sudah punya akun?{" "}
              <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                Masuk
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
