import { Injectable, OnModuleInit } from '@nestjs/common'
import { fasilitas as fasilitasAwal } from '../../../shared/data'
import { PrismaService } from '../database/prisma.service'
import { FasilitasModel } from '../models/fasilitas.model'
import { LaporanService } from '../laporan/laporan.service'

@Injectable()
export class FasilitasService implements OnModuleInit {
  constructor(
    private readonly laporanService: LaporanService,
    private readonly prisma: PrismaService,
  ) {}

  async onModuleInit() {
    if (await this.prisma.fasilitas.count() === 0) {
      await this.prisma.fasilitas.createMany({ data: fasilitasAwal })
    }
  }

  async findAll(): Promise<FasilitasModel[]> {
    const fasilitasDasar = await this.prisma.fasilitas.findMany({ orderBy: { id: 'asc' } })
    const laporanTerbaru = (await this.laporanService.getSemua())
      .filter((item) => item.status === 'Ditinjau' && item.detailFasilitas)
      .sort((a, b) => (b.tanggalISO ?? b.tanggal ?? '').localeCompare(a.tanggalISO ?? a.tanggal ?? ''))

    return fasilitasDasar.map((fasilitas) => {
      const laporan = laporanTerbaru.find((item) => item.detailFasilitas?.fasilitasId === fasilitas.id)
      if (!laporan?.detailFasilitas) return fasilitas
      const detail = laporan.detailFasilitas
      return {
        ...fasilitas,
        status: detail.statusOperasional || fasilitas.status,
        kapasitas: detail.dayaKeluaran != null ? `${detail.dayaKeluaran} MW` : fasilitas.kapasitas,
        suhuPendingin: detail.suhuPendingin ?? fasilitas.suhuPendingin,
        waktuPembaruan: laporan.tanggal,
        deskripsiPembaruan: laporan.deskripsi,
        laporanDitinjau: true,
      }
    })
  }
}
