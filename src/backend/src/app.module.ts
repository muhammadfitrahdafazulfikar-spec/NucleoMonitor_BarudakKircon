import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { LaporanEntity } from './database/entities/laporan.entity'
import { FasilitasEntity } from './database/entities/fasilitas.entity'
import { FasilitasModule } from './fasilitas/fasilitas.module'
import { LaporanModule } from './laporan/laporan.module'
import { PemantauanModule } from './pemantauan/pemantauan.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_NAME', 'nucleomonitor'),
        entities: [LaporanEntity, FasilitasEntity],
        synchronize: config.get<string>('DB_SYNC', 'false') === 'true',
      }),
    }),
    LaporanModule,
    PemantauanModule,
    FasilitasModule,
  ],
})
export class AppModule {}
