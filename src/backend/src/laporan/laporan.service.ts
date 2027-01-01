import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common'
import { laporanAwal } from '../../../shared/data'

type Laporan = { id: string; kategori: string; status?: string; [key: string]: unknown }

@Injectable()
export class LaporanService {
  private laporan: Laporan[] = structuredClone(laporanAwal) as Laporan[]

  findAll() {
    return this.laporan
  }

  replaceAll(laporan: unknown) {
    if (!Array.isArray(laporan)) throw new BadRequestException('Body harus berupa daftar laporan.')
    this.laporan = laporan as Laporan[]
    return this.laporan
  }

  create(item: Laporan) {
    if (!item?.id || !item?.kategori) throw new BadRequestException('ID dan kategori laporan wajib diisi.')
    if (this.laporan.some((laporan) => laporan.id.toLowerCase() === item.id.toLowerCase())) {
      throw new ConflictException('ID laporan sudah digunakan.')
    }
    this.laporan = [...this.laporan, item]
    return item
  }

  updateStatus(id: string, status: string) {
    if (!['Ditinjau', 'Menunggu Tinjauan'].includes(status)) {
      throw new BadRequestException('Status tinjauan tidak valid.')
    }
    const index = this.laporan.findIndex((item) => item.id === id)
    if (index < 0) throw new NotFoundException('Laporan tidak ditemukan.')
    this.laporan[index] = { ...this.laporan[index], status }
    return this.laporan[index]
  }

  remove(id: string) {
    const exists = this.laporan.some((item) => item.id === id)
    if (!exists) throw new NotFoundException('Laporan tidak ditemukan.')
    this.laporan = this.laporan.filter((item) => item.id !== id)
    return { id }
  }
}
