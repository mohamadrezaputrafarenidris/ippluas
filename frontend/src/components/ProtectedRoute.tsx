import { Navigate, Outlet } from "react-router-dom"
import { useAuth, pathDashboard } from "@/context/AuthContext"
import type { Peran } from "@/types"

export function ProtectedRoute({ peran }: { peran: Peran | Peran[] }) {
  const { sesi } = useAuth()
  if (!sesi) {
    return <Navigate to="/login" replace />
  }
  const diizinkan = Array.isArray(peran) ? peran.includes(sesi.peran) : sesi.peran === peran
  if (!diizinkan) {
    return <Navigate to={pathDashboard(sesi.peran)} replace />
  }
  return <Outlet />
}
