import { Injectable } from '@nestjs/common'
import { LaporanService } from '../laporan/laporan.service'
import { PemantauanModel } from '../models/pemantauan.model'

const DEFINISI: Record<string, { jenis: PemantauanModel['jenis']; parameter: string }> = {
  pm25: { jenis: 'Udara', parameter: 'PM2.5' },
  phAir: { jenis: 'Air', parameter: 'pH air' },
  phTanah: { jenis: 'Tanah', parameter: 'pH tanah' },
}
const KUNCI_KATEGORI: Record<string, string> = {
  'Kualitas Udara': 'pm25',
  'Kualitas Air': 'phAir',
  'Kualitas Tanah': 'phTanah',
}

@Injectable()
export class PemantauanService {
  constructor(private readonly laporanService: LaporanService) {}

  async findAll(): Promise<PemantauanModel[]> {
    const terbaru = new Map<string, PemantauanModel>()
    const laporanDitinjau = (await this.laporanService.getSemua())
      .filter((item) => item.status === 'Ditinjau')
      .sort((a, b) => (b.tanggalISO ?? b.tanggal ?? '').localeCompare(a.tanggalISO ?? a.tanggal ?? ''))

    for (const laporan of laporanDitinjau) {
      const kunci = KUNCI_KATEGORI[laporan.kategori]
      const definisi = kunci ? DEFINISI[kunci] : undefined
      const nilai = kunci ? laporan.pengukuran?.[kunci] : undefined
      if (definisi && typeof nilai === 'number' && !terbaru.has(kunci)) {
        terbaru.set(kunci, {
          id: laporan.id,
          ...definisi,
          nilai,
          aktivitas: laporan.deskripsi || 'Pengukuran dari laporan',
        })
      }
    }
    return [...terbaru.values()]
  }
}
