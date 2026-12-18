import { useEffect } from "react"

export function useJudulHalaman(judul: string) {
  useEffect(() => {
    document.title = `${judul} - Kasir UMKM`
  }, [judul])
}
