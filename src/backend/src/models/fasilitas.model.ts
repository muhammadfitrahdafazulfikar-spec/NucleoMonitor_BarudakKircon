export interface FasilitasModel {
  id: string
  nama: string
  lokasi: string
  kapasitas: string
  status: string
  suhuPendingin?: number | null
  waktuPembaruan?: string
  deskripsiPembaruan?: string
  laporanDitinjau?: boolean
}
