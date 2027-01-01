export type StatusTinjauan = 'Ditinjau' | 'Menunggu Tinjauan'

export interface LaporanModel {
  id: string
  jenisLaporan?: 'Lingkungan' | 'Fasilitas'
  kategori: string
  tanggal?: string
  tanggalISO?: string
  status?: StatusTinjauan
  deskripsi?: string
  pengukuran?: Record<string, number | null>
  detailFasilitas?: {
    fasilitasId: string
    namaFasilitas: string
    statusOperasional: string
    dayaKeluaran: number | null
    suhuPendingin: number | null
  }
}
