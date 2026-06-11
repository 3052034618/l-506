import { Repository, FindManyOptions } from 'typeorm';
import { AppDataSource } from '../config/database';
import { AuditPlan, AuditPlanStatus } from '../models/AuditPlan';
import { BaseRepository } from './BaseRepository';
import { QueryParams } from '../types';

export class AuditPlanRepository extends BaseRepository<AuditPlan> {
  constructor() {
    super(AppDataSource.getRepository(AuditPlan));
  }

  async findByIdWithRelations(id: number): Promise<AuditPlan | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['creator', 'approver', 'projects'],
    });
  }

  async findByYear(planYear: number): Promise<AuditPlan[]> {
    return this.repository.find({
      where: { planYear },
      relations: ['creator', 'approver'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByStatus(status: AuditPlanStatus): Promise<AuditPlan[]> {
    return this.repository.find({
      where: { status },
      relations: ['creator', 'approver'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCreatedBy(createdBy: number): Promise<AuditPlan[]> {
    return this.repository.find({
      where: { createdBy },
      relations: ['creator', 'approver'],
      order: { createdAt: 'DESC' },
    });
  }

  async paginateWithFilters(
    params: QueryParams,
    filters?: {
      planYear?: number;
      status?: AuditPlanStatus;
      createdBy?: number;
      search?: string;
    }
  ) {
    const findOptions: FindManyOptions<AuditPlan> = {
      relations: ['creator', 'approver'],
      where: {},
    };

    if (filters) {
      if (filters.planYear) {
        (findOptions.where as any).planYear = filters.planYear;
      }
      if (filters.status) {
        (findOptions.where as any).status = filters.status;
      }
      if (filters.createdBy) {
        (findOptions.where as any).createdBy = filters.createdBy;
      }
      if (filters.search) {
        const queryBuilder = this.repository
          .createQueryBuilder('auditPlan')
          .leftJoinAndSelect('auditPlan.creator', 'creator')
          .leftJoinAndSelect('auditPlan.approver', 'approver')
          .where('auditPlan.title LIKE :search OR auditPlan.description LIKE :search', {
            search: `%${filters.search}%`,
          });

        if (filters.planYear) {
          queryBuilder.andWhere('auditPlan.planYear = :planYear', { planYear: filters.planYear });
        }
        if (filters.status) {
          queryBuilder.andWhere('auditPlan.status = :status', { status: filters.status });
        }
        if (filters.createdBy) {
          queryBuilder.andWhere('auditPlan.createdBy = :createdBy', { createdBy: filters.createdBy });
        }

        return this.paginate(params, { where: queryBuilder.getQuery() } as any);
      }
    }

    return this.paginate(params, findOptions);
  }

  async updateTotalProjects(id: number, totalProjects: number): Promise<void> {
    await this.repository.update(id, { totalProjects });
  }

  async approve(id: number, approvedBy: number): Promise<void> {
    await this.repository.update(id, {
      status: AuditPlanStatus.PUBLISHED,
      approvedBy,
      approvedAt: new Date(),
    });
  }

  async existsByYearAndTitle(planYear: number, title: string, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.repository
      .createQueryBuilder('auditPlan')
      .where('auditPlan.planYear = :planYear AND auditPlan.title = :title', { planYear, title });

    if (excludeId) {
      queryBuilder.andWhere('auditPlan.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }
}

export const auditPlanRepository = new AuditPlanRepository();

export default AuditPlanRepository;
