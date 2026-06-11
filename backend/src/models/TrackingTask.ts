import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { RectificationPlan } from './RectificationPlan';
import { User } from './User';

export type TrackingTaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

@Entity('tracking_tasks')
@Index(['isOverdue', 'escalated'])
@Index(['deadline'])
export class TrackingTask {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  rectificationId: number;

  @ManyToOne(() => RectificationPlan, (plan) => plan.trackingTasks)
  @JoinColumn({ name: 'rectificationId' })
  rectificationPlan: RectificationPlan;

  @Column({ type: 'varchar', length: 200 })
  taskName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'date' })
  deadline: Date;

  @Column({ type: 'bigint' })
  assignedTo: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assignedTo' })
  assignee: User;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: TrackingTaskStatus;

  @Column({ type: 'boolean', default: false })
  isOverdue: boolean;

  @Column({ type: 'boolean', default: false })
  escalated: boolean;

  @Column({ type: 'datetime', nullable: true })
  escalatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  escalatedTo: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'escalatedTo' })
  escalationTarget: User;

  @Column({ type: 'datetime', nullable: true })
  completedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default TrackingTask;
