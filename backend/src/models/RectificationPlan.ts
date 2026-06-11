import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { AuditFinding } from './AuditFinding';
import { User } from './User';
import { TrackingTask } from './TrackingTask';

export type RectificationPlanStatus = 'pending_review' | 'approved' | 'rejected' | 'in_progress' | 'completed';

@Entity('rectification_plans')
export class RectificationPlan {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  findingId: number;

  @ManyToOne(() => AuditFinding, (finding) => finding.rectificationPlans)
  @JoinColumn({ name: 'findingId' })
  finding: AuditFinding;

  @Column({ type: 'text' })
  planContent: string;

  @Column({ type: 'text' })
  expectedEffect: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  deadline: Date;

  @Column({ type: 'text', nullable: true })
  actualEffect: string;

  @Column({ type: 'date', nullable: true })
  actualCompletionDate: Date;

  @Column({ type: 'bigint' })
  submittedBy: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'submittedBy' })
  submitter: User;

  @Column({ type: 'varchar', length: 20, default: 'pending_review' })
  status: RectificationPlanStatus;

  @Column({ type: 'json', nullable: true })
  deadlineComparison: object;

  @OneToMany(() => TrackingTask, (task) => task.rectificationPlan)
  trackingTasks: TrackingTask[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default RectificationPlan;
