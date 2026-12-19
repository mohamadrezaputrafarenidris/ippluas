import { useEffect, useState } from "react"
import { Package } from "lucide-react"
import { cn } from "cn"

/** URL foto produk: gabungkan dengan VITE_API_BASE_URL bila diisi. */
export function urlFotoProduk(fotoUrl: string): string {
  if (/^https?:\/\//i.test(fotoUrl)) return fotoUrl
  const dasar = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")
  return `${dasar}${fotoUrl}`
}

/**
 * Foto produk dengan placeholder netral (latar muted/slate-100 + ikon) bila tidak ada foto
 * atau gambar gagal dimuat.
 */
export function FotoProduk({
  fotoUrl,
  alt,
  className,
  ukuranIkon = "size-6",
}: {
  fotoUrl?: string | null
  alt: string
  className?: string
  ukuranIkon?: string
}) {
  const [gagal, setGagal] = useState(false)

  useEffect(() => {
    setGagal(false)
  }, [fotoUrl])

  if (!fotoUrl || gagal) {
    return (
      <div
        role="img"
        aria-label={`Tidak ada foto ${alt}`}
        className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}
      >
        <Package className={ukuranIkon} aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={urlFotoProduk(fotoUrl)}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setGagal(true)}
      className={cn("object-cover", className)}
    />
  )
}
