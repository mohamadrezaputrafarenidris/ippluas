import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { Store } from "lucide-react"
import { toast } from "sonner"
import { useAuth, pathDashboard } from "@/context/AuthContext"
import { pesanError } from "@/lib/error"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"

const skema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
})

type FormLogin = z.infer<typeof skema>

export default function LoginPage() {
  useJudulHalaman("Masuk")
  const { sesi, masuk } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [proses, setProses] = useState(false)

  const form = useForm<FormLogin>({
    resolver: zodResolver(skema),
    defaultValues: { username: "", password: "" },
  })

  if (sesi) {
    return <Navigate to={pathDashboard(sesi.peran)} replace />
  }

  const kirim = form.handleSubmit(async (nilai) => {
    setError(null)
    setProses(true)
    try {
      const baru = await masuk(nilai.username, nilai.password)
      const dari = (location.state as { dari?: string } | null)?.dari
      toast.success(`Selamat datang, ${baru.nama}.`)
      navigate(dari || pathDashboard(baru.peran), { replace: true })
    } catch (e) {
      const pesan = pesanError(e)
      setError(pesan)
      toast.error(pesan)
    } finally {
      setProses(false)
    }
  })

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
            <CardTitle>Masuk</CardTitle>
            <CardDescription>Gunakan akun Anda untuk melanjutkan.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="Masukkan username"
                  aria-invalid={!!form.formState.errors.username}
                  {...form.register("username")}
                />
                {form.formState.errors.username ? (
                  <p className="text-xs text-destructive">{form.formState.errors.username.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
                ) : null}
              </div>
              {error ? (
                <div className="rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              ) : null}
              <Button type="submit" className="h-11 w-full" disabled={proses}>
                {proses ? "Memproses..." : "Masuk"}
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Belum punya akun?{" "}
              <Link to="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
                Daftar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
