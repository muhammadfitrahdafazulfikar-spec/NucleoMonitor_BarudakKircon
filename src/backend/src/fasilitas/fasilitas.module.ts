import { Module } from '@nestjs/common'
import { LaporanModule } from '../laporan/laporan.module'
import { FasilitasController } from './fasilitas.controller'
import { FasilitasService } from './fasilitas.service'

@Module({
  imports: [LaporanModule],
  controllers: [FasilitasController],
  providers: [FasilitasService],
})
export class FasilitasModule {}
