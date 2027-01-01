type AdaTanggalLaporan = { tanggalISO?: string; tanggal?: string }

const BULAN_INDONESIA: Record<string, number> = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
}

export function waktuLaporan(item: AdaTanggalLaporan): number {
  if (item.tanggalISO) {
    const waktuISO = Date.parse(`${item.tanggalISO}T00:00:00Z`)
    if (Number.isFinite(waktuISO)) return waktuISO
  }

  const cocok = item.tanggal?.trim().toLocaleLowerCase('id-ID')
    .match(/^(\d{1,2})\s+([\p{L}]+)\s+(\d{4})$/u)
  if (cocok) {
    const bulan = BULAN_INDONESIA[cocok[2]]
    if (bulan !== undefined) return Date.UTC(Number(cocok[3]), bulan, Number(cocok[1]))
  }

  return 0
}

export function urutkanLaporanTerbaru<T extends AdaTanggalLaporan>(laporan: T[]): T[] {
  return [...laporan].sort((a, b) => waktuLaporan(b) - waktuLaporan(a))
}
