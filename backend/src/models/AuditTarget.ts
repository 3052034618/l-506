import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { RiskScore } from './RiskScore';
import { BusinessData } from './BusinessData';

@Entity('audit_targets')
export class AuditTarget {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 50 })
  @Index()
  type: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  manager: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  managerContact: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => RiskScore, (riskScore) => riskScore.target)
  riskScores: RiskScore[];

  @OneToMany(() => BusinessData, (businessData) => businessData.target)
  businessData: BusinessData[];

  @OneToMany(() => AuditProject, (project) => project.target)
  projects: AuditProject[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  updatedBy: number;
}

export default AuditTarget;
