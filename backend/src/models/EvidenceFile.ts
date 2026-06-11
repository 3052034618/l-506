import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AuditProject } from './AuditProject';
import { AuditFinding } from './AuditFinding';
import { User } from './User';

@Entity('evidence_files')
export class EvidenceFile {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  projectId: number;

  @ManyToOne(() => AuditProject, (project) => project.evidenceFiles)
  @JoinColumn({ name: 'projectId' })
  project: AuditProject;

  @Column({ type: 'bigint', nullable: true })
  findingId: number;

  @ManyToOne(() => AuditFinding, (finding) => finding.evidenceFiles, { nullable: true })
  @JoinColumn({ name: 'findingId' })
  finding: AuditFinding;

  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 255 })
  originalName: string;

  @Column({ type: 'varchar', length: 500 })
  filePath: string;

  @Column({ type: 'bigint', default: 0 })
  fileSize: number;

  @Column({ type: 'varchar', length: 50 })
  fileType: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  fileHash: string;

  @Column({ type: 'boolean', default: true })
  formatValid: boolean;

  @Column({ type: 'json', nullable: true })
  validationResult: object;

  @Column({ type: 'bigint' })
  uploadedBy: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploadedBy' })
  uploader: User;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploadedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default EvidenceFile;
