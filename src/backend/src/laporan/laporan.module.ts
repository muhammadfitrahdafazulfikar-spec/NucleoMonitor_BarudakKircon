import { Module } from '@nestjs/common'
import { LaporanController } from './laporan.controller'
import { LaporanService } from './laporan.service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { LaporanEntity } from '../database/entities/laporan.entity'

@Module({
  imports: [TypeOrmModule.forFeature([LaporanEntity])],
  controllers: [LaporanController],
  providers: [LaporanService],
  exports: [LaporanService],
})
export class LaporanModule {}
