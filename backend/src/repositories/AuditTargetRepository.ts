import { Repository, FindOptionsWhere, Between } from 'typeorm';
import { AppDataSource } from '../config/database';
import { AuditTarget } from '../models/AuditTarget';
import { BaseRepository } from './BaseRepository';

export class AuditTargetRepository extends BaseRepository<AuditTarget> {
  constructor() {
    super(AppDataSource.getRepository(AuditTarget));
  }

  async findByCode(code: string): Promise<AuditTarget | null> {
    return this.repository.findOne({
      where: { code },
      relations: ['riskScores', 'businessData'],
    });
  }

  async findByType(type: string): Promise<AuditTarget[]> {
    return this.repository.find({
      where: { type, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findByDepartment(department: string): Promise<AuditTarget[]> {
    return this.repository.find({
      where: { department, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveTargets(): Promise<AuditTarget[]> {
    return this.repository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async existsByCode(code: string): Promise<boolean> {
    return this.exists({ code } as any);
  }

  async existsByCodeAndId(code: string, id: number): Promise<boolean> {
    const count = await this.repository.count({
      where: { code, id: { $ne: id } as any } as any,
    });
    return count > 0;
  }

  async findByFilters(filters: {
    type?: string;
    department?: string;
    isActive?: boolean;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<FindOptionsWhere<AuditTarget>> {
    const where: FindOptionsWhere<AuditTarget> = {} as FindOptionsWhere<AuditTarget>;

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.department) {
      where.department = filters.department;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.startDate && filters.endDate) {
      where.createdAt = Between(filters.startDate, filters.endDate) as any;
    }

    return where;
  }

  async findByIdWithRelations(id: number): Promise<AuditTarget | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['riskScores', 'businessData', 'projects'],
    });
  }
}

export const auditTargetRepository = new AuditTargetRepository();

export default AuditTargetRepository;
