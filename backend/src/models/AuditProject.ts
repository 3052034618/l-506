import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { AuditPlan } from './AuditPlan';
import { AuditTarget } from './AuditTarget';
import { User } from './User';
import { AuditorAssignment } from './AuditorAssignment';
import { EvidenceFile } from './EvidenceFile';
import { AuditFinding } from './AuditFinding';

@Entity('audit_projects')
export class AuditProject {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  planId: number;

  @Column({ type: 'bigint' })
  targetId: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50 })
  projectType: string;

  @Column({ type: 'varchar', length: 20 })
  riskLevel: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  riskScore: number;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: string;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'date', nullable: true })
  actualStart: Date;

  @Column({ type: 'date', nullable: true })
  actualEnd: Date;

  @Column({ type: 'bigint' })
  createdBy: number;

  @ManyToOne(() => AuditPlan, (plan) => plan.projects)
  @JoinColumn({ name: 'planId' })
  plan: AuditPlan;

  @ManyToOne(() => AuditTarget, (target) => target.projects)
  @JoinColumn({ name: 'targetId' })
  target: AuditTarget;

  @ManyToOne(() => User, (user) => user.createdAuditProjects)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @OneToMany(() => AuditorAssignment, (assignment) => assignment.project)
  auditorAssignments: AuditorAssignment[];

  @OneToMany(() => EvidenceFile, (file) => file.project)
  evidenceFiles: EvidenceFile[];

  @OneToMany(() => AuditFinding, (finding) => finding.project)
  findings: AuditFinding[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default AuditProject;
