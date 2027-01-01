import { Injectable, ConflictException, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { laporanAwal } from '../../../shared/data'
import { LaporanEntity } from '../database/entities/laporan.entity'
import { LaporanModel } from '../models/laporan.model'

@Injectable()
export class LaporanService implements OnModuleInit {
  constructor(@InjectRepository(LaporanEntity) private readonly laporanRepository: Repository<LaporanEntity>) {}

  async onModuleInit() {
    if (await this.laporanRepository.count() === 0) {
      await this.laporanRepository.save(laporanAwal.map((data) => this.laporanRepository.create({ id: data.id, data: data as LaporanModel })))
    }
  }

  async findAll(): Promise<LaporanModel[]> {
    const rows = await this.laporanRepository.find()
    return rows.map((row) => row.data)
  }

  async replaceAll(laporan: unknown): Promise<LaporanModel[]> {
    if (!Array.isArray(laporan)) throw new BadRequestException('Body harus berupa daftar laporan.')
    const data = laporan as LaporanModel[]
    await this.laporanRepository.manager.transaction(async (manager) => {
      await manager.clear(LaporanEntity)
      if (data.length) await manager.save(LaporanEntity, data.map((item) => ({ id: item.id, data: item })))
    })
    return data
  }

  async create(item: LaporanModel): Promise<LaporanModel> {
    if (!item?.id || !item?.kategori) throw new BadRequestException('ID dan kategori laporan wajib diisi.')
    const duplicate = await this.laporanRepository.createQueryBuilder('laporan')
      .where('LOWER(laporan.id) = LOWER(:id)', { id: item.id }).getOne()
    if (duplicate) {
      throw new ConflictException('ID laporan sudah digunakan.')
    }
    await this.laporanRepository.save({ id: item.id, data: item })
    return item
  }

  async updateStatus(id: string, status: string): Promise<LaporanModel> {
    if (!['Ditinjau', 'Menunggu Tinjauan'].includes(status)) {
      throw new BadRequestException('Status tinjauan tidak valid.')
    }
    const row = await this.laporanRepository.findOneBy({ id })
    if (!row) throw new NotFoundException('Laporan tidak ditemukan.')
    row.data = { ...row.data, status: status as LaporanModel['status'] }
    await this.laporanRepository.save(row)
    return row.data
  }

  async remove(id: string) {
    const result = await this.laporanRepository.delete({ id })
    if (!result.affected) throw new NotFoundException('Laporan tidak ditemukan.')
    return { id }
  }

  getSemua() { return this.findAll() }
}
