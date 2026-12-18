import { Ticket, Users, Package, LayoutDashboard, FileText } from "lucide-react"
import { LayoutPemilik, type ItemSidebar } from "@/components/layout/LayoutPemilik"

const items: ItemSidebar[] = [
  { ke: "/pemilik", label: "Dashboard", ikon: <LayoutDashboard className="size-4" />, akhir: true },
  { ke: "/pemilik/produk", label: "Produk", ikon: <Package className="size-4" /> },
  { ke: "/pemilik/promo", label: "Promo", ikon: <Ticket className="size-4" /> },
  { ke: "/pemilik/kasir", label: "Akun Kasir", ikon: <Users className="size-4" /> },
  { ke: "/pemilik/laporan", label: "Laporan Harian", ikon: <FileText className="size-4" /> },
]

export function LayoutPemilikApp() {
  return <LayoutPemilik items={items} />
}
