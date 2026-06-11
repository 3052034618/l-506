import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { AuditProject } from './AuditProject';

export enum AuditPlanStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

@Entity('audit_plans')
export class AuditPlan {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'int' })
  planYear: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20, default: AuditPlanStatus.DRAFT })
  status: AuditPlanStatus;

  @Column({ type: 'int', default: 0 })
  totalProjects: number;

  @Column({ type: 'bigint' })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  approvedBy: number;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @ManyToOne(() => User, (user) => user.createdAuditPlans)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, (user) => user.approvedAuditPlans)
  @JoinColumn({ name: 'approvedBy' })
  approver: User;

  @OneToMany(() => AuditProject, (project) => project.plan)
  projects: AuditProject[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default AuditPlan;
