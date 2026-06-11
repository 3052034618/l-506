import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AuditFinding } from './AuditFinding';

export type IssueListStatus = 'pending' | 'rectifying' | 'verified' | 'closed';

@Entity('issue_lists')
export class IssueList {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  findingId: number;

  @ManyToOne(() => AuditFinding, (finding) => finding.issues)
  @JoinColumn({ name: 'findingId' })
  finding: AuditFinding;

  @Column({ type: 'varchar', length: 50 })
  issueNo: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 100 })
  responsibleDepartment: string;

  @Column({ type: 'varchar', length: 50 })
  responsiblePerson: string;

  @Column({ type: 'date' })
  deadline: Date;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: IssueListStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default IssueList;
