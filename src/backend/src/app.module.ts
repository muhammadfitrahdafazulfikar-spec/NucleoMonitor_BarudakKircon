import { Module } from '@nestjs/common'
import { LaporanController } from './laporan/laporan.controller'
import { LaporanService } from './laporan/laporan.service'

@Module({
  controllers: [LaporanController],
  providers: [LaporanService],
})
export class AppModule {}
