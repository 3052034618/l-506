import { Repository, FindManyOptions } from 'typeorm';
import { AppDataSource } from '../config/database';
import { AuditProject } from '../models/AuditProject';
import { BaseRepository } from './BaseRepository';
import { QueryParams } from '../types';

export class AuditProjectRepository extends BaseRepository<AuditProject> {
  constructor() {
    super(AppDataSource.getRepository(AuditProject));
  }

  async findByIdWithRelations(id: number): Promise<AuditProject | null> {
    return this.repository.findOne({
      where: { id },
      relations: [
        'plan',
        'target',
        'creator',
        'auditorAssignments',
        'auditorAssignments.auditor',
        'evidenceFiles',
        'findings',
      ],
    });
  }

  async findByPlanId(planId: number): Promise<AuditProject[]> {
    return this.repository.find({
      where: { planId },
      relations: ['target', 'creator', 'auditorAssignments', 'auditorAssignments.auditor'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByTargetId(targetId: number): Promise<AuditProject[]> {
    return this.repository.find({
      where: { targetId },
      relations: ['plan', 'target', 'creator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByRiskLevel(riskLevel: string): Promise<AuditProject[]> {
    return this.repository.find({
      where: { riskLevel },
      relations: ['plan', 'target', 'creator'],
      order: { riskScore: 'DESC' },
    });
  }

  async findByStatus(status: string): Promise<AuditProject[]> {
    return this.repository.find({
      where: { status },
      relations: ['plan', 'target', 'creator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCreatedBy(createdBy: number): Promise<AuditProject[]> {
    return this.repository.find({
      where: { createdBy },
      relations: ['plan', 'target'],
      order: { createdAt: 'DESC' },
    });
  }

  async paginateWithFilters(
    params: QueryParams,
    filters?: {
      planId?: number;
      targetId?: number;
      riskLevel?: string;
      status?: string;
      projectType?: string;
      createdBy?: number;
      startDateFrom?: string;
      startDateTo?: string;
      search?: string;
    }
  ) {
    const findOptions: FindManyOptions<AuditProject> = {
      relations: ['plan', 'target', 'creator'],
      where: {},
    };

    if (filters) {
      if (filters.planId) {
        (findOptions.where as any).planId = filters.planId;
      }
      if (filters.targetId) {
        (findOptions.where as any).targetId = filters.targetId;
      }
      if (filters.riskLevel) {
        (findOptions.where as any).riskLevel = filters.riskLevel;
      }
      if (filters.status) {
        (findOptions.where as any).status = filters.status;
      }
      if (filters.projectType) {
        (findOptions.where as any).projectType = filters.projectType;
      }
      if (filters.createdBy) {
        (findOptions.where as any).createdBy = filters.createdBy;
      }
      if (filters.search) {
        const queryBuilder = this.repository
          .createQueryBuilder('auditProject')
          .leftJoinAndSelect('auditProject.plan', 'plan')
          .leftJoinAndSelect('auditProject.target', 'target')
          .leftJoinAndSelect('auditProject.creator', 'creator')
          .where('auditProject.title LIKE :search OR auditProject.description LIKE :search', {
            search: `%${filters.search}%`,
          });

        if (filters.planId) {
          queryBuilder.andWhere('auditProject.planId = :planId', { planId: filters.planId });
        }
        if (filters.targetId) {
          queryBuilder.andWhere('auditProject.targetId = :targetId', { targetId: filters.targetId });
        }
        if (filters.riskLevel) {
          queryBuilder.andWhere('auditProject.riskLevel = :riskLevel', { riskLevel: filters.riskLevel });
        }
        if (filters.status) {
          queryBuilder.andWhere('auditProject.status = :status', { status: filters.status });
        }
        if (filters.projectType) {
          queryBuilder.andWhere('auditProject.projectType = :projectType', { projectType: filters.projectType });
        }
        if (filters.createdBy) {
          queryBuilder.andWhere('auditProject.createdBy = :createdBy', { createdBy: filters.createdBy });
        }
        if (filters.startDateFrom) {
          queryBuilder.andWhere('auditProject.startDate >= :startDateFrom', { startDateFrom: filters.startDateFrom });
        }
        if (filters.startDateTo) {
          queryBuilder.andWhere('auditProject.startDate <= :startDateTo', { startDateTo: filters.startDateTo });
        }

        return this.paginate(params, { where: queryBuilder.getQuery() } as any);
      }
    }

    return this.paginate(params, findOptions);
  }

  async updateStatus(id: number, status: string): Promise<void> {
    await this.repository.update(id, { status });
  }

  async updateRiskScore(id: number, riskScore: number, riskLevel: string): Promise<void> {
    await this.repository.update(id, { riskScore, riskLevel });
  }

  async countByPlanId(planId: number): Promise<number> {
    return this.repository.count({ where: { planId } as any });
  }

  async countByStatusAndPlanId(planId: number, status: string): Promise<number> {
    return this.repository.count({ where: { planId, status } as any });
  }
}

export const auditProjectRepository = new AuditProjectRepository();

export default AuditProjectRepository;
