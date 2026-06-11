import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AuditFinding } from './AuditFinding';
import { User } from './User';

export type ConfirmationStatus = 'pending' | 'confirmed' | 'rejected' | 'overdue';

@Entity('confirmations')
export class Confirmation {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  findingId: number;

  @ManyToOne(() => AuditFinding, (finding) => finding.confirmations)
  @JoinColumn({ name: 'findingId' })
  finding: AuditFinding;

  @Column({ type: 'varchar', length: 100 })
  department: string;

  @Column({ type: 'varchar', length: 50 })
  contactPerson: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  contactInfo: string;

  @Column({ type: 'date' })
  confirmationDeadline: Date;

  @Column({ type: 'bigint', nullable: true })
  confirmedBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'confirmedBy' })
  confirmer: User;

  @Column({ type: 'datetime', nullable: true })
  confirmedAt: Date;

  @Column({ type: 'text', nullable: true })
  confirmationOpinion: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: ConfirmationStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default Confirmation;
