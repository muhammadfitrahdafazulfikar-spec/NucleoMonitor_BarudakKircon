import { Module } from '@nestjs/common'
import 'dotenv/config'
import { PrismaModule } from './database/prisma.module'
import { AuthModule } from './auth/auth.module'
import { FasilitasModule } from './fasilitas/fasilitas.module'
import { LaporanModule } from './laporan/laporan.module'
import { PemantauanModule } from './pemantauan/pemantauan.module'

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    LaporanModule,
    PemantauanModule,
    FasilitasModule,
  ],
})
export class AppModule {}
