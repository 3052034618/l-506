import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { AuditTarget } from './AuditTarget';
import { RiskModel } from './RiskModel';

@Entity('risk_scores')
@Index(['targetId', 'periodType', 'periodValue'])
@Index(['riskLevel'])
export class RiskScore {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  targetId: number;

  @ManyToOne(() => AuditTarget, (target) => target.riskScores)
  @JoinColumn({ name: 'targetId' })
  target: AuditTarget;

  @Column({ type: 'bigint' })
  modelId: number;

  @ManyToOne(() => RiskModel, (model) => model.riskScores)
  @JoinColumn({ name: 'modelId' })
  model: RiskModel;

  @Column({ type: 'varchar', length: 20, default: 'year' })
  periodType: string;

  @Column({ type: 'varchar', length: 20 })
  periodValue: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  totalScore: number;

  @Column({ type: 'varchar', length: 20 })
  riskLevel: string;

  @Column({ type: 'json', nullable: true })
  detailScores: Record<string, any>;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  calculatedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  updatedBy: number;
}

export default RiskScore;
