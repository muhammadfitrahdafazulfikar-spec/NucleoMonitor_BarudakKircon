export interface PemantauanModel {
  id: string
  jenis: 'Udara' | 'Air' | 'Tanah'
  parameter: string
  nilai: number
  aktivitas: string
}
