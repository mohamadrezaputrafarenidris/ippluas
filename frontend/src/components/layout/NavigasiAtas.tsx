import { useState, type ReactNode } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { ChevronDown, LogOut, Menu, Store } from "lucide-react"
import { cn } from "cn"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface ItemNavigasi {
  ke: string
  label: string
  ikon: ReactNode
  akhir?: boolean
  lencana?: number
}

const LABEL_PERAN: Record<string, string> = {
  PELANGGAN: "Pelanggan",
  KASIR: "Kasir",
  PEMILIK: "Pemilik",
}

function TautanNav({
  item,
  mobile = false,
  onKlik,
}: {
  item: ItemNavigasi
  mobile?: boolean
  onKlik?: () => void
}) {
  return (
    <NavLink
      to={item.ke}
      end={item.akhir}
      onClick={onKlik}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
          mobile ? "h-11" : "h-9",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )
      }
    >
      {item.ikon}
      <span>{item.label}</span>
      {item.lencana && item.lencana > 0 ? (
        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-xs font-semibold text-secondary-foreground">
          {item.lencana}
        </span>
      ) : null}
    </NavLink>
  )
}

function MenuAkun() {
  const { sesi, keluar } = useAuth()
  const navigate = useNavigate()
  if (!sesi) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="min-w-0 gap-1.5 px-2">
          <span className="max-w-20 truncate sm:max-w-36">{sesi.nama}</span>
          <ChevronDown className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>
          <div className="text-sm font-medium">{sesi.nama}</div>
          <div className="text-xs font-normal text-muted-foreground">
            {sesi.username} · {LABEL_PERAN[sesi.peran] ?? sesi.peran}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            keluar()
            navigate("/login", { replace: true })
          }}
        >
          <LogOut className="size-4" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function NavigasiAtas({
  judulAplikasi,
  items,
  aksiKanan,
}: {
  judulAplikasi: string
  items: ItemNavigasi[]
  aksiKanan?: ReactNode
}) {
  const [terbuka, setTerbuka] = useState(false)
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <Sheet open={terbuka} onOpenChange={setTerbuka}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buka menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle className="flex items-center gap-2 text-sm">
                  <Store className="size-4" />
                  {judulAplikasi}
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-3">
                {items.map((item) => (
                  <SheetClose key={item.ke} asChild>
                    <TautanNav item={item} mobile onKlik={() => setTerbuka(false)} />
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <div className="flex shrink-0 items-center gap-2 text-sm font-semibold whitespace-nowrap">
            <Store className="size-4 shrink-0" />
            <span>{judulAplikasi}</span>
          </div>
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {items.map((item) => (
              <TautanNav key={item.ke} item={item} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {aksiKanan}
            <MenuAkun />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
