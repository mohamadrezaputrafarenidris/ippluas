import { Navigate, Route, Routes, BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider, useAuth, pathDashboard } from "@/context/AuthContext"
import { KeranjangProvider } from "@/context/KeranjangContext"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { LayoutPelanggan } from "@/components/layout/LayoutPelanggan"
import { LayoutKasir } from "@/components/layout/LayoutKasir"
import { LayoutPemilikApp } from "@/components/layout/LayoutPemilikApp"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage"
import AksesDitolakPage from "@/pages/AksesDitolakPage"
import StrukPage from "@/pages/StrukPage"
import DashboardPelanggan from "@/pages/pelanggan/DashboardPelanggan"
import KatalogPage from "@/pages/pelanggan/KatalogPage"
import KeranjangPage from "@/pages/pelanggan/KeranjangPage"
import CheckoutPage from "@/pages/pelanggan/CheckoutPage"
import RiwayatPage from "@/pages/pelanggan/RiwayatPage"
import PoinPage from "@/pages/pelanggan/PoinPage"
import DashboardKasir from "@/pages/kasir/DashboardKasir"
import PesananMasukPage from "@/pages/kasir/PesananMasukPage"
import DetailPesananKasirPage from "@/pages/kasir/DetailPesananKasirPage"
import DashboardPemilik from "@/pages/pemilik/DashboardPemilik"
import ProdukPage from "@/pages/pemilik/ProdukPage"
import PromoPage from "@/pages/pemilik/PromoPage"
import AkunKasirPage from "@/pages/pemilik/AkunKasirPage"
import LaporanHarianPage from "@/pages/pemilik/LaporanHarianPage"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 10_000,
    },
  },
})

function HalamanAwal() {
  const { sesi } = useAuth()
  return <Navigate to={sesi ? pathDashboard(sesi.peran) : "/login"} replace />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <KeranjangProvider>
          <BrowserRouter>
            <Toaster />
            <Routes>
              <Route path="/" element={<HalamanAwal />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/akses-ditolak" element={<AksesDitolakPage />} />

              <Route element={<ProtectedRoute peran="PELANGGAN" />}>
                <Route element={<LayoutPelanggan />}>
                  <Route path="/pelanggan" element={<DashboardPelanggan />} />
                  <Route path="/pelanggan/katalog" element={<KatalogPage />} />
                  <Route path="/pelanggan/keranjang" element={<KeranjangPage />} />
                  <Route path="/pelanggan/checkout" element={<CheckoutPage />} />
                  <Route path="/pelanggan/riwayat" element={<RiwayatPage />} />
                  <Route path="/pelanggan/poin" element={<PoinPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute peran="KASIR" />}>
                <Route element={<LayoutKasir />}>
                  <Route path="/kasir" element={<DashboardKasir />} />
                  <Route path="/kasir/pesanan" element={<PesananMasukPage />} />
                  <Route path="/kasir/pesanan/:kodePesanan" element={<DetailPesananKasirPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute peran="PEMILIK" />}>
                <Route element={<LayoutPemilikApp />}>
                  <Route path="/pemilik" element={<DashboardPemilik />} />
                  <Route path="/pemilik/produk" element={<ProdukPage />} />
                  <Route path="/pemilik/promo" element={<PromoPage />} />
                  <Route path="/pemilik/kasir" element={<AkunKasirPage />} />
                  <Route path="/pemilik/laporan" element={<LaporanHarianPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute peran={["PELANGGAN", "KASIR"]} />}>
                <Route path="/struk/:id" element={<StrukPage />} />
              </Route>

              <Route path="*" element={<HalamanAwal />} />
            </Routes>
          </BrowserRouter>
        </KeranjangProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
