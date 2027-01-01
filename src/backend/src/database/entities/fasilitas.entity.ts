import { Column, Entity, PrimaryColumn } from 'typeorm'

@Entity({ name: 'fasilitas' })
export class FasilitasEntity {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id: string

  @Column({ type: 'varchar', length: 150 })
  nama: string

  @Column({ type: 'varchar', length: 150 })
  lokasi: string

  @Column({ type: 'varchar', length: 80 })
  kapasitas: string

  @Column({ type: 'varchar', length: 50 })
  status: string

  @Column({ type: 'double precision', nullable: true })
  suhuPendingin: number | null
}
