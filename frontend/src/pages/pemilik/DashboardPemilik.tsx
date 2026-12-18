import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { AlertTriangle, Receipt, Wallet } from "lucide-react"
import { laporanRentang, ringkasanPemilik } from "@/api/laporan"
import { pesanError } from "@/lib/error"
import { formatRupiah, formatTanggal, geserTanggal } from "@/lib/format"
import { useJudulHalaman } from "@/hooks/useDokumenTitle"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/State"
import { KartuSkeleton, TableSkeleton } from "@/components/common/DataView"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const formatRingkas = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
})

export default function DashboardPemilik() {
  useJudulHalaman("Dashboard Pemilik")
  const [rentang, setRentang] = useState<"7" | "30">("7")

  const ringkasan = useQuery({
    queryKey: ["ringkasan-pemilik"],
    queryFn: ringkasanPemilik,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })

  const tanggalSampai = ringkasan.data?.tanggal
  const tanggalDari = tanggalSampai
    ? geserTanggal(tanggalSampai, -(Number(rentang) - 1))
    : undefined

  const grafik = useQuery({
    queryKey: ["laporan-rentang", tanggalDari, tanggalSampai],
    queryFn: () => laporanRentang(tanggalDari!, tanggalSampai!),
    enabled: !!tanggalDari && !!tanggalSampai,
  })

  const dataGrafik = useMemo(
    () =>
      (grafik.data?.hari ?? []).map((h) => ({
        tanggal: h.tanggal,
        label: `${h.tanggal.slice(8, 10)}/${h.tanggal.slice(5, 7)}`,
        pendapatan: h.totalPendapatan,
        jumlah: h.jumlahPesananSelesai,
      })),
    [grafik.data]
  )

  return (
    <div>
      <PageHeader
        judul="Dashboard Pemilik"
        deskripsi={
          ringkasan.data
            ? `Ringkasan hari ini, ${formatTanggal(ringkasan.data.tanggal)} WITA.`
            : "Ringkasan penjualan usaha Anda."
        }
      />

      {ringkasan.isLoading ? (
        <KartuSkeleton jumlah={3} />
      ) : ringkasan.isError ? (
        <ErrorState pesan={pesanError(ringkasan.error)} onCobaLagi={() => ringkasan.refetch()} />
      ) : ringkasan.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-muted-foreground">Pendapatan Hari Ini</CardTitle>
                <Wallet className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="tabular text-2xl font-semibold">
                  {formatRupiah(ringkasan.data.totalPendapatan)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Dari pesanan selesai hari ini.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-muted-foreground">Pesanan Selesai Hari Ini</CardTitle>
                <Receipt className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="tabular text-2xl font-semibold">
                  {ringkasan.data.jumlahPesananSelesai}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pesanan berstatus selesai dibayar.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-muted-foreground">Produk Stok Menipis</CardTitle>
                <AlertTriangle className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="tabular text-2xl font-semibold">
                  {ringkasan.data.stokMenipis.length}
                </div>
                <Link
                  to="/pemilik/produk"
                  className="mt-1 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Kelola produk
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <Card>
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>Pendapatan {rentang} Hari Terakhir</CardTitle>
                <Tabs value={rentang} onValueChange={(v) => setRentang(v as "7" | "30")}>
                  <TabsList className="h-9">
                    <TabsTrigger value="7" className="h-full px-3">
                      7 Hari
                    </TabsTrigger>
                    <TabsTrigger value="30" className="h-full px-3">
                      30 Hari
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                {grafik.isLoading ? (
                  <div className="h-64 animate-pulse rounded-md bg-muted" />
                ) : grafik.isError ? (
                  <ErrorState pesan={pesanError(grafik.error)} onCobaLagi={() => grafik.refetch()} />
                ) : dataGrafik.length === 0 ? (
                  <EmptyState pesan="Belum ada data pendapatan." />
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dataGrafik} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid vertical={false} stroke="var(--border)" />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                          interval={rentang === "30" ? 4 : 0}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={56}
                          tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                          tickFormatter={(v: number) => `Rp${formatRingkas.format(v)}`}
                        />
                        <Tooltip
                          cursor={{ fill: "var(--muted)" }}
                          formatter={(value) => [formatRupiah(Number(value)), "Pendapatan"]}
                          labelFormatter={(label) => `Tanggal ${label}`}
                          contentStyle={{
                            background: "var(--popover)",
                            border: "1px solid var(--border)",
                            borderRadius: "var(--radius)",
                            fontSize: 12,
                            color: "var(--popover-foreground)",
                          }}
                        />
                        <Bar dataKey="pendapatan" fill="var(--chart-1)" radius={[3, 3, 0, 0]} maxBarSize={36} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Produk Terlaris Hari Ini</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {ringkasan.data.produkTerlaris.length === 0 ? (
                    <p className="px-4 text-sm text-muted-foreground">Belum ada penjualan hari ini.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Produk</TableHead>
                          <TableHead className="text-right">Terjual</TableHead>
                          <TableHead className="text-right">Penjualan</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {ringkasan.data.produkTerlaris.map((p) => (
                          <TableRow key={p.produkId}>
                            <TableCell>
                              <div className="font-medium">{p.namaProduk ?? "-"}</div>
                              <div className="text-xs text-muted-foreground">{p.kodeProduk ?? "-"}</div>
                            </TableCell>
                            <TableCell className="tabular text-right">{p.jumlahTerjual}</TableCell>
                            <TableCell className="tabular text-right">
                              {formatRupiah(p.totalPenjualan)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Stok Menipis</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {ringkasan.data.stokMenipis.length === 0 ? (
                    <p className="px-4 text-sm text-muted-foreground">
                      Semua produk aktif memiliki stok yang cukup.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Produk</TableHead>
                          <TableHead className="text-right">Stok</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {ringkasan.data.stokMenipis.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell>
                              <div className="font-medium">{p.nama}</div>
                              <div className="text-xs text-muted-foreground">{p.kode}</div>
                            </TableCell>
                            <TableCell className="tabular text-right font-medium text-status-batal">
                              {p.stok}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : null}

      {ringkasan.isLoading ? (
        <div className="mt-6">
          <TableSkeleton kolom={3} baris={3} />
        </div>
      ) : null}
    </div>
  )
}
