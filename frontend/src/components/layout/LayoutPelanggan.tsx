import { Link } from "react-router-dom"
import { History, LayoutDashboard, ShoppingBag, ShoppingCart, Star } from "lucide-react"
import { useKeranjang } from "@/context/KeranjangContext"
import { NavigasiAtas, type ItemNavigasi } from "@/components/layout/NavigasiAtas"

export function LayoutPelanggan() {
  const keranjang = useKeranjang()
  const items: ItemNavigasi[] = [
    { ke: "/pelanggan", label: "Dashboard", ikon: <LayoutDashboard className="size-4" />, akhir: true },
    { ke: "/pelanggan/katalog", label: "Katalog", ikon: <ShoppingBag className="size-4" /> },
    {
      ke: "/pelanggan/keranjang",
      label: "Keranjang",
      ikon: <ShoppingCart className="size-4" />,
      lencana: keranjang.totalUnit,
    },
    { ke: "/pelanggan/riwayat", label: "Riwayat", ikon: <History className="size-4" /> },
    { ke: "/pelanggan/poin", label: "Poin", ikon: <Star className="size-4" /> },
  ]

  return (
    <NavigasiAtas
      judulAplikasi="Kasir UMKM"
      items={items}
      aksiKanan={
        <Link
          to="/pelanggan/keranjang"
          aria-label="Buka keranjang"
          className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted md:hidden"
        >
          <ShoppingCart className="size-5" />
          {keranjang.totalUnit > 0 ? (
            <span className="tabular absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {keranjang.totalUnit}
            </span>
          ) : null}
        </Link>
      }
    />
  )
}
