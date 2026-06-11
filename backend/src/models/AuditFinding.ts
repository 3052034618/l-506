import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { AuditProject } from './AuditProject';
import { User } from './User';
import { IssueList } from './IssueList';
import { Confirmation } from './Confirmation';
import { RectificationPlan } from './RectificationPlan';
import { EvidenceFile } from './EvidenceFile';

export type AuditFindingStatus = 'pending_confirm' | 'confirmed' | 'rectifying' | 'completed' | 'closed';

@Entity('audit_findings')
export class AuditFinding {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  projectId: number;

  @ManyToOne(() => AuditProject, (project) => project.findings)
  @JoinColumn({ name: 'projectId' })
  project: AuditProject;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 20 })
  riskLevel: string;

  @Column({ type: 'varchar', length: 50 })
  category: string;

  @Column({ type: 'text', nullable: true })
  auditCriteria: string;

  @Column({ type: 'varchar', length: 20, default: 'pending_confirm' })
  status: AuditFindingStatus;

  @Column({ type: 'bigint' })
  discoveredBy: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'discoveredBy' })
  discoverer: User;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  discoveredAt: Date;

  @Column({ type: 'boolean', default: true })
  autoClassified: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  classificationRule: string;

  @OneToMany(() => IssueList, (issue) => issue.finding)
  issues: IssueList[];

  @OneToMany(() => Confirmation, (confirmation) => confirmation.finding)
  confirmations: Confirmation[];

  @OneToMany(() => RectificationPlan, (plan) => plan.finding)
  rectificationPlans: RectificationPlan[];

  @OneToMany(() => EvidenceFile, (file) => file.finding)
  evidenceFiles: EvidenceFile[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default AuditFinding;
