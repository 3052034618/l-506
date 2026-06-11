import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { AuditTarget } from './AuditTarget';

@Entity('business_data')
@Index(['targetId', 'dataSource', 'dataPeriod'])
export class BusinessData {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  targetId: number;

  @ManyToOne(() => AuditTarget, (target) => target.businessData)
  @JoinColumn({ name: 'targetId' })
  target: AuditTarget;

  @Column({ type: 'varchar', length: 50 })
  dataSource: string;

  @Column({ type: 'varchar', length: 50 })
  dataType: string;

  @Column({ type: 'varchar', length: 20 })
  dataPeriod: string;

  @Column({ type: 'json' })
  dataContent: Record<string, any>;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalId: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  collectedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  updatedBy: number;
}

export default BusinessData;
