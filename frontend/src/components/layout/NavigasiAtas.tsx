import { useState, type ReactNode } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { LogOut, Menu, Store, User } from "lucide-react"
import { cn } from "cn"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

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
          "inline-flex items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-150",
          mobile ? "h-11 w-full rounded-lg" : "h-8",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-transparent hover:text-foreground"
        )
      }
    >
      {item.ikon}
      <span>{item.label}</span>
      {item.lencana && item.lencana > 0 ? (
        <span className="tabular ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-soft px-1.5 text-[11px] font-semibold text-primary-soft-foreground">
          {item.lencana}
        </span>
      ) : null}
    </NavLink>
  )
}

function ChipPengguna() {
  const { sesi } = useAuth()
  if (!sesi) return null
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-1.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <User className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[13px] font-semibold text-foreground">
          {LABEL_PERAN[sesi.peran] ?? sesi.peran}: {sesi.nama}
        </div>
        <div className="truncate text-xs text-muted-foreground">{sesi.username}</div>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Store className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col leading-none">
        <span className="font-heading text-base font-bold">RM SIDU</span>
        <span className="mt-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
          Rumah Makan
        </span>
      </div>
    </div>
  )
}

export function NavigasiAtas({
  judulAplikasi = "RM SIDU",
  items,
  aksiKanan,
  breakpoint = "md",
}: {
  judulAplikasi?: string
  items: ItemNavigasi[]
  aksiKanan?: ReactNode
  breakpoint?: "md" | "xl"
}) {
  const [terbuka, setTerbuka] = useState(false)
  const { keluar } = useAuth()
  const navigate = useNavigate()
  const tahun = new Date().getFullYear()

  const navKelas = breakpoint === "xl" ? "hidden xl:flex" : "hidden md:flex"
  const menuKelas = breakpoint === "xl" ? "xl:hidden" : "md:hidden"
  const kananKelas = breakpoint === "xl" ? "hidden xl:flex" : "hidden md:flex"

  const keluarAplikasi = () => {
    setTerbuka(false)
    keluar()
    navigate("/login", { replace: true })
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Sheet open={terbuka} onOpenChange={setTerbuka}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className={menuKelas} aria-label="Buka menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle asChild>
                  <div>
                    <Brand />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-3">
                {items.map((item) => (
                  <SheetClose key={item.ke} asChild>
                    <TautanNav item={item} mobile onKlik={() => setTerbuka(false)} />
                  </SheetClose>
                ))}
              </nav>
              <SheetFooter className="border-t border-border">
                <ChipPengguna />
                <Button variant="outline" className="w-full border-destructive-border text-destructive hover:bg-destructive-soft" onClick={keluarAplikasi}>
                  <LogOut className="size-4" />
                  Logout
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-3">
            <Brand />
            <span className="sr-only">{judulAplikasi}</span>
          </div>

          <nav className={cn("ml-2 items-center rounded-lg bg-surface-muted p-1", navKelas)} aria-label="Navigasi utama">
            {items.map((item) => (
              <TautanNav key={item.ke} item={item} />
            ))}
          </nav>

          <div className={cn("ml-auto items-center gap-2", kananKelas)}>
            {aksiKanan}
            <ChipPengguna />
            <Button
              variant="outline"
              size="sm"
              className="h-9 border-destructive-border bg-card px-3 text-destructive hover:bg-destructive-soft"
              onClick={keluarAplikasi}
            >
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {tahun} RM SIDU. Sistem pemesanan dan kasir rumah makan.
        </div>
      </footer>
    </div>
  )
}
