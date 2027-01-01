import { Module } from '@nestjs/common'
import 'dotenv/config'
import { PrismaModule } from './database/prisma.module'
import { FasilitasModule } from './fasilitas/fasilitas.module'
import { LaporanModule } from './laporan/laporan.module'
import { PemantauanModule } from './pemantauan/pemantauan.module'

@Module({
  imports: [
    PrismaModule,
    LaporanModule,
    PemantauanModule,
    FasilitasModule,
  ],
})
export class AppModule {}
