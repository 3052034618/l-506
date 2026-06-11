import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

export type AuditReportType = 'monthly' | 'quarterly' | 'yearly' | 'special';

@Entity('audit_reports')
export class AuditReport {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  reportNo: string;

  @Column({ type: 'enum', enum: ['monthly', 'quarterly', 'yearly', 'special'], default: 'monthly' })
  reportType: AuditReportType;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'bigint', nullable: true })
  generatedBy: number;

  @ManyToOne(() => User, (user) => user.auditReports)
  @JoinColumn({ name: 'generatedBy' })
  generatedByUser: User;

  @Column({ type: 'json', nullable: true })
  statisticsData: Record<string, any>;

  @Column({ type: 'json', nullable: true })
  chartsData: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  pdfPath: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  excelPath: string;

  @Column({ type: 'int', default: 0 })
  viewCount: number;

  @Column({ type: 'varchar', length: 20, default: 'draft' })
  status: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'bigint', nullable: true })
  createdBy: number;

  @Column({ type: 'bigint', nullable: true })
  updatedBy: number;
}

export default AuditReport;
