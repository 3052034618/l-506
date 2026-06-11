import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { AuditProject } from './AuditProject';
import { User } from './User';

export enum AuditorRole {
  LEADER = 'leader',
  MEMBER = 'member',
}

@Entity('auditor_assignments')
@Unique(['projectId', 'auditorId'])
export class AuditorAssignment {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  projectId: number;

  @Column({ type: 'bigint' })
  auditorId: number;

  @Column({ type: 'varchar', length: 20, default: AuditorRole.MEMBER })
  role: AuditorRole;

  @Column({ type: 'int', default: 100 })
  workload: number;

  @ManyToOne(() => AuditProject, (project) => project.auditorAssignments)
  @JoinColumn({ name: 'projectId' })
  project: AuditProject;

  @ManyToOne(() => User, (user) => user.auditorAssignments)
  @JoinColumn({ name: 'auditorId' })
  auditor: User;

  @CreateDateColumn({ type: 'timestamp' })
  assignedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default AuditorAssignment;
