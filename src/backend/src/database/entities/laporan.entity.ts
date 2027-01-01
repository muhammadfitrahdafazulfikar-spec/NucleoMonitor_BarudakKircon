import { Column, Entity, PrimaryColumn } from 'typeorm'
import { LaporanModel } from '../../models/laporan.model'

@Entity({ name: 'laporan' })
export class LaporanEntity {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id: string

  @Column({ type: 'jsonb' })
  data: LaporanModel
}
