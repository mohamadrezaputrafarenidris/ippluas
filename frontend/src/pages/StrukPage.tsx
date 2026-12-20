import { Link, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Printer } from "lucide-react"
import { ambilStruk } from "@/api/pesanan"
import { pesanError } from "@/lib/error"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { ErrorState } from "@/components/common/State"
import { StrukPesanan } from "@/components/common/StrukPesanan"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export default function StrukPage() {
  useJudulHalaman("Struk Pesanan")
  const { id } = useParams<{ id: string }>()
  const pesananId = Number(id)

  const query = useQuery({
    queryKey: ["struk", pesananId],
    queryFn: () => ambilStruk(pesananId),
    enabled: Number.isFinite(pesananId) && pesananId > 0,
    retry: false,
  })

  if (!Number.isFinite(pesananId) || pesananId <= 0) {
    return <ErrorState pesan="Pesanan tidak ditemukan." />
  }

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto max-w-md px-4 py-6">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" asChild>
            <Link to="/kasir/pesanan">
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            {query.data ? (
              <Button variant="outline" asChild>
                <Link to={`/kasir/pesanan/${encodeURIComponent(query.data.kodePesanan)}`}>
                  Detail Pesanan
                </Link>
              </Button>
            ) : null}
            <Button onClick={() => window.print()} disabled={!query.data}>
              <Printer className="size-4" />
              Cetak
            </Button>
          </div>
        </div>

        {query.isLoading ? (
          <Skeleton className="h-96 w-full rounded-xl" />
        ) : query.isError ? (
          <ErrorState pesan={pesanError(query.error)} onCobaLagi={() => query.refetch()} />
        ) : query.data ? (
          <StrukPesanan struk={query.data} areaId="area-struk" />
        ) : null}
      </div>
    </div>
  )
}
