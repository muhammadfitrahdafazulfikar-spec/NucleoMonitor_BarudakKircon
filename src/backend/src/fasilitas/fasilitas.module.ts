import { Module } from '@nestjs/common'
import { LaporanModule } from '../laporan/laporan.module'
import { FasilitasController } from './fasilitas.controller'
import { FasilitasService } from './fasilitas.service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { FasilitasEntity } from '../database/entities/fasilitas.entity'

@Module({
  imports: [LaporanModule, TypeOrmModule.forFeature([FasilitasEntity])],
  controllers: [FasilitasController],
  providers: [FasilitasService],
})
export class FasilitasModule {}
