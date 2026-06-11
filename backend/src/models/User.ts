import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, BeforeInsert, BeforeUpdate } from 'typeorm';
import { Role } from './Role';
import { AuditPlan } from './AuditPlan';
import { AuditProject } from './AuditProject';
import { AuditorAssignment } from './AuditorAssignment';
import { UserRole } from './UserRole';
import { AuditReport } from './AuditReport';
import { Notification } from './Notification';
import { hashPassword } from '../utils/helpers';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nickname: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  avatar: string;

  @Column({ type: 'bigint', nullable: true })
  roleId: number;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  @Column({ type: 'boolean', default: false })
  isPhoneVerified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'varchar', length: 45, nullable: true })
  lastLoginIp: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  updatedBy: number;

  @OneToMany(() => AuditPlan, (plan) => plan.creator)
  createdAuditPlans: AuditPlan[];

  @OneToMany(() => AuditPlan, (plan) => plan.approver)
  approvedAuditPlans: AuditPlan[];

  @OneToMany(() => AuditProject, (project) => project.creator)
  createdAuditProjects: AuditProject[];

  @OneToMany(() => AuditorAssignment, (assignment) => assignment.auditor)
  auditorAssignments: AuditorAssignment[];

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];

  @OneToMany(() => AuditReport, (report) => report.generatedByUser)
  auditReports: AuditReport[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPasswordBeforeSave() {
    if (this.password && this.password.length < 60) {
      this.password = await hashPassword(this.password);
    }
  }
}

export default User;
