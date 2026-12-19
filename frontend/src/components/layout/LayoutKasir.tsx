import { History, LayoutDashboard, ReceiptText } from "lucide-react"
import { NavigasiAtas, type ItemNavigasi } from "@/components/layout/NavigasiAtas"

const items: ItemNavigasi[] = [
  { ke: "/kasir", label: "Dashboard", ikon: <LayoutDashboard className="size-4" />, akhir: true },
  { ke: "/kasir/pesanan", label: "Pesanan Masuk", ikon: <ReceiptText className="size-4" /> },
  { ke: "/kasir/riwayat", label: "Riwayat", ikon: <History className="size-4" /> },
]

export function LayoutKasir() {
  return <NavigasiAtas judulAplikasi="RM SIDU" items={items} />
}
