import { Navigate, Route, Routes, BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider, useAuth, pathDashboard } from "@/context/AuthContext"
import { KeranjangProvider } from "@/context/KeranjangContext"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage"
import AksesDitolakPage from "@/pages/AksesDitolakPage"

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
              <Route path="*" element={<HalamanAwal />} />
            </Routes>
          </BrowserRouter>
        </KeranjangProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
