import { History, LayoutDashboard, ShoppingBag } from "lucide-react"
import { useKeranjang } from "@/context/KeranjangContext"
import { NavigasiAtas, type ItemNavigasi } from "@/components/layout/NavigasiAtas"

export function LayoutPelanggan() {
  const keranjang = useKeranjang()
  const items: ItemNavigasi[] = [
    { ke: "/pelanggan", label: "Dashboard", ikon: <LayoutDashboard className="size-4" />, akhir: true },
    {
      ke: "/pelanggan/pesan",
      label: "Buat Pesanan",
      ikon: <ShoppingBag className="size-4" />,
      lencana: keranjang.totalUnit,
    },
    { ke: "/pelanggan/riwayat", label: "Riwayat", ikon: <History className="size-4" /> },
  ]

  return <NavigasiAtas judulAplikasi="RM SIDU" items={items} />
}
