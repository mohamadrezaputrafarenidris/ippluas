import { useEffect, useState } from "react"

export function useDebounce<T>(nilai: T, jedaMs = 300): T {
  const [hasil, setHasil] = useState(nilai)
  useEffect(() => {
    const id = window.setTimeout(() => setHasil(nilai), jedaMs)
    return () => window.clearTimeout(id)
  }, [nilai, jedaMs])
  return hasil
}
