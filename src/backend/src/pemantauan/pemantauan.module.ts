import { Module } from '@nestjs/common'
import { LaporanModule } from '../laporan/laporan.module'
import { PemantauanController } from './pemantauan.controller'
import { PemantauanService } from './pemantauan.service'

@Module({
  imports: [LaporanModule],
  controllers: [PemantauanController],
  providers: [PemantauanService],
  exports: [PemantauanService],
})
export class PemantauanModule {}
