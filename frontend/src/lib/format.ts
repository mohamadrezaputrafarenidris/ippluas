const formatAngka = new Intl.NumberFormat("id-ID")

/** Rupiah tanpa desimal, contoh: Rp86.378 */
export function formatRupiah(nilai: number): string {
  return `Rp${formatAngka.format(nilai)}`
}

/** Angka dengan pemisah ribuan, contoh: 86.378 */
export function formatAngkaId(nilai: number): string {
  return formatAngka.format(nilai)
}

/**
 * Backend mengirim LocalDateTime zona WITA tanpa offset, mis. "2026-12-19T08:00:00".
 * Ubah menjadi Date dengan offset +08:00.
 */
export function parseWita(waktu: string): Date {
  const tanpaZona = waktu.replace(/([+-]\d{2}:\d{2}|Z)$/, "")
  return new Date(`${tanpaZona}+08:00`)
}

const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Makassar",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

const formatJam = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Makassar",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

const formatTanggalPanjang = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Makassar",
  day: "numeric",
  month: "short",
  year: "numeric",
})

/** "19/12/2026 08:15" (WITA) */
export function formatTanggalWaktu(waktu: string | null | undefined): string {
  if (!waktu) return "-"
  return formatWaktu.format(parseWita(waktu))
}

/** "08:15" (WITA) */
export function formatJamWita(waktu: string | Date): string {
  const tanggal = typeof waktu === "string" ? parseWita(waktu) : waktu
  return formatJam.format(tanggal)
}

/** "19 Des 2026" dari "2026-12-19" */
export function formatTanggal(tanggal: string): string {
  return formatTanggalPanjang.format(parseWita(`${tanggal}T00:00:00`))
}

/** Tanggal hari ini (WITA) dalam format yyyy-MM-dd, dari waktu server. */
export function tanggalWitaDariServer(waktuServer: string): string {
  return waktuServer.slice(0, 10)
}

/** Tanggal yyyy-MM-dd digeser sejumlah hari (aritmetika kalender murni). */
export function geserTanggal(tanggal: string, jumlahHari: number): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number)
  const d = new Date(Date.UTC(tahun, bulan - 1, hari + jumlahHari))
  return d.toISOString().slice(0, 10)
}

/** Ubah detik tersisa menjadi "MM:SS" atau "HH:MM:SS". */
export function formatHitungMundur(sisaDetik: number): string {
  const total = Math.max(0, Math.floor(sisaDetik))
  const jam = Math.floor(total / 3600)
  const menit = Math.floor((total % 3600) / 60)
  const detik = total % 60
  const dua = (n: number) => String(n).padStart(2, "0")
  return jam > 0 ? `${dua(jam)}:${dua(menit)}:${dua(detik)}` : `${dua(menit)}:${dua(detik)}`
}
