import { Injectable, ConflictException, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { laporanAwal } from '../../../shared/data'
import { PrismaService } from '../database/prisma.service'
import { LaporanModel } from '../models/laporan.model'

@Injectable()
export class LaporanService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    if (await this.prisma.laporan.count() === 0) {
      await this.prisma.laporan.createMany({
        data: laporanAwal.map((data) => ({ id: data.id, data: data as Prisma.InputJsonValue })),
      })
    }
  }

  async findAll(): Promise<LaporanModel[]> {
    const rows = await this.prisma.laporan.findMany({ orderBy: { id: 'asc' } })
    return rows.map((row) => row.data as unknown as LaporanModel)
  }

  async replaceAll(laporan: unknown): Promise<LaporanModel[]> {
    if (!Array.isArray(laporan)) throw new BadRequestException('Body harus berupa daftar laporan.')
    const data = laporan as LaporanModel[]
    if (data.some((item) => !item?.id || !item?.kategori)) {
      throw new BadRequestException('Setiap laporan wajib memiliki ID dan kategori.')
    }
    if (new Set(data.map((item) => item.id.toLowerCase())).size !== data.length) {
      throw new ConflictException('Daftar laporan memiliki ID duplikat.')
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.laporan.deleteMany()
      if (data.length) {
        await tx.laporan.createMany({
          data: data.map((item) => ({ id: item.id, data: item as unknown as Prisma.InputJsonValue })),
        })
      }
    })
    return data
  }

  async create(item: LaporanModel): Promise<LaporanModel> {
    if (!item?.id || !item?.kategori) throw new BadRequestException('ID dan kategori laporan wajib diisi.')
    const existing = await this.prisma.laporan.findMany({ select: { id: true } })
    if (existing.some((laporan) => laporan.id.toLowerCase() === item.id.toLowerCase())) {
      throw new ConflictException('ID laporan sudah digunakan.')
    }
    await this.prisma.laporan.create({ data: { id: item.id, data: item as unknown as Prisma.InputJsonValue } })
    return item
  }

  async updateStatus(id: string, status: string): Promise<LaporanModel> {
    if (!['Ditinjau', 'Menunggu Tinjauan'].includes(status)) {
      throw new BadRequestException('Status tinjauan tidak valid.')
    }
    const row = await this.prisma.laporan.findUnique({ where: { id } })
    if (!row) throw new NotFoundException('Laporan tidak ditemukan.')
    const data = { ...(row.data as unknown as LaporanModel), status: status as LaporanModel['status'] }
    await this.prisma.laporan.update({
      where: { id },
      data: { data: data as unknown as Prisma.InputJsonValue },
    })
    return data
  }

  async remove(id: string) {
    const result = await this.prisma.laporan.deleteMany({ where: { id } })
    if (!result.count) throw new NotFoundException('Laporan tidak ditemukan.')
    return { id }
  }

  getSemua() { return this.findAll() }
}
