import { useState, type ReactNode } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { LogOut, Menu, Store } from "lucide-react"
import { cn } from "cn"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export interface ItemSidebar {
  ke: string
  label: string
  ikon: ReactNode
  akhir?: boolean
}

function TautanSidebar({
  item,
  mobile = false,
  onKlik,
}: {
  item: ItemSidebar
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
          "flex items-center gap-2.5 rounded-md px-3 text-sm font-medium transition-colors",
          mobile ? "h-11" : "h-9",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )
      }
    >
      {item.ikon}
      <span>{item.label}</span>
    </NavLink>
  )
}

export function LayoutPemilik({ items }: { items: ItemSidebar[] }) {
  const { sesi, keluar } = useAuth()
  const navigate = useNavigate()
  const [terbuka, setTerbuka] = useState(false)

  return (
    <div className="min-h-svh bg-background lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4 text-sm font-semibold text-sidebar-foreground">
          <Store className="size-4" />
          Kasir UMKM
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {items.map((item) => (
            <TautanSidebar key={item.ke} item={item} />
          ))}
        </nav>
        <div className="border-t border-sidebar-border px-4 py-3 text-xs text-muted-foreground">
          Panel Pemilik
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card px-4">
          <Sheet open={terbuka} onOpenChange={setTerbuka}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle className="flex items-center gap-2 text-sm">
                  <Store className="size-4" />
                  Kasir UMKM
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-3">
                {items.map((item) => (
                  <SheetClose key={item.ke} asChild>
                    <TautanSidebar item={item} mobile onKlik={() => setTerbuka(false)} />
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <span className="text-sm font-medium text-muted-foreground lg:hidden">Panel Pemilik</span>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="px-2">
                  <span className="max-w-36 truncate">{sesi?.nama ?? "Akun"}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <div className="text-sm font-medium">{sesi?.nama}</div>
                  <div className="text-xs font-normal text-muted-foreground">
                    {sesi?.username} · Pemilik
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
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
