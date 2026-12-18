import { useQuery } from "@tanstack/react-query"
import { Award, Sparkles } from "lucide-react"
import { ambilProfil } from "@/api/auth"
import { pesanError } from "@/lib/error"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { ErrorState } from "@/components/common/State"
import { KartuSkeleton } from "@/components/common/DataView"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const LABEL_TIER: Record<string, string> = {
  BASIC: "Basic",
  SILVER: "Silver",
  GOLD: "Gold",
}

export default function PoinPage() {
  useJudulHalaman("Poin dan Tier")
  const profil = useQuery({
    queryKey: ["profil"],
    queryFn: ambilProfil,
  })

  return (
    <div>
      <PageHeader judul="Poin dan Tier" deskripsi="Poin didapat dari setiap pembayaran pesanan yang selesai." />

      {profil.isLoading ? (
        <KartuSkeleton jumlah={3} />
      ) : profil.isError ? (
        <ErrorState pesan={pesanError(profil.error)} onCobaLagi={() => profil.refetch()} />
      ) : profil.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-muted-foreground">Total Poin</CardTitle>
                <Award className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="tabular text-2xl font-semibold">{profil.data.totalPoin ?? 0}</div>
                <p className="mt-1 text-xs text-muted-foreground">Akumulasi poin Anda.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-muted-foreground">Tier</CardTitle>
                <Sparkles className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Badge variant="secondary" className="h-6 px-2.5 text-sm">
                  {LABEL_TIER[profil.data.tier ?? "BASIC"] ?? profil.data.tier}
                </Badge>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pengali poin x{profil.data.pengali ?? 1}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-muted-foreground">Menuju Tier Berikutnya</CardTitle>
              </CardHeader>
              <CardContent>
                {profil.data.tierBerikutnya ? (
                  <>
                    <div className="tabular text-2xl font-semibold">
                      {profil.data.poinMenujuTierBerikutnya ?? 0}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      poin lagi menuju {LABEL_TIER[profil.data.tierBerikutnya] ?? profil.data.tierBerikutnya}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-base font-semibold">Tier tertinggi</div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Anda sudah berada di tier Gold.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6 max-w-2xl">
            <CardHeader>
              <CardTitle>Ketentuan Poin</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>Poin dasar = pembulatan ke bawah dari total bayar dibagi Rp10.000.</p>
              <p>Poin dikali pengali tier: Basic x1 (0-99 poin), Silver x2 (100-499 poin), Gold x3 (500 poin ke atas).</p>
              <p>Belanja dengan total minimal Rp200.000 mendapat bonus 5 poin.</p>
              <p>Tier ditentukan dari total poin sebelum transaksi.</p>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}
