import { useNavigate } from "react-router-dom"
import { ShieldAlert } from "lucide-react"
import { useAuth, pathDashboard } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"

export default function AksesDitolakPage() {
  useJudulHalaman("Akses Ditolak")
  const { sesi } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-3 py-4 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="text-lg">Akses ditolak</h1>
          <p className="text-sm text-muted-foreground">
            Anda tidak memiliki izin untuk membuka halaman ini.
          </p>
          <Button
            className="mt-2 h-11 w-full"
            onClick={() => navigate(sesi ? pathDashboard(sesi.peran) : "/login", { replace: true })}
          >
            {sesi ? "Kembali ke Dashboard" : "Ke Halaman Masuk"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
