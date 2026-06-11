import { Repository, FindManyOptions } from 'typeorm';
import { AppDataSource } from '../config/database';
import { AuditorAssignment, AuditorRole } from '../models/AuditorAssignment';
import { BaseRepository } from './BaseRepository';
import { QueryParams } from '../types';

export class AuditorAssignmentRepository extends BaseRepository<AuditorAssignment> {
  constructor() {
    super(AppDataSource.getRepository(AuditorAssignment));
  }

  async findByIdWithRelations(id: number): Promise<AuditorAssignment | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['project', 'project.plan', 'auditor'],
    });
  }

  async findByProjectId(projectId: number): Promise<AuditorAssignment[]> {
    return this.repository.find({
      where: { projectId },
      relations: ['auditor'],
      order: { role: 'ASC', assignedAt: 'DESC' },
    });
  }

  async findByAuditorId(auditorId: number): Promise<AuditorAssignment[]> {
    return this.repository.find({
      where: { auditorId },
      relations: ['project', 'project.plan', 'project.target'],
      order: { assignedAt: 'DESC' },
    });
  }

  async findByProjectIdAndRole(projectId: number, role: AuditorRole): Promise<AuditorAssignment[]> {
    return this.repository.find({
      where: { projectId, role },
      relations: ['auditor'],
    });
  }

  async findByAuditorIdAndStatus(auditorId: number, projectStatus: string): Promise<AuditorAssignment[]> {
    return this.repository.find({
      where: { auditorId } as any,
      relations: ['project', 'project.plan', 'project.target'],
      order: { assignedAt: 'DESC' },
    }).then((assignments) =>
      assignments.filter((a) => a.project.status === projectStatus)
    );
  }

  async paginateWithFilters(
    params: QueryParams,
    filters?: {
      projectId?: number;
      auditorId?: number;
      role?: AuditorRole;
      assignedAtFrom?: string;
      assignedAtTo?: string;
    }
  ) {
    const findOptions: FindManyOptions<AuditorAssignment> = {
      relations: ['project', 'project.plan', 'auditor'],
      where: {},
    };

    if (filters) {
      if (filters.projectId) {
        (findOptions.where as any).projectId = filters.projectId;
      }
      if (filters.auditorId) {
        (findOptions.where as any).auditorId = filters.auditorId;
      }
      if (filters.role) {
        (findOptions.where as any).role = filters.role;
      }
      if (filters.assignedAtFrom || filters.assignedAtTo) {
        const queryBuilder = this.repository
          .createQueryBuilder('auditorAssignment')
          .leftJoinAndSelect('auditorAssignment.project', 'project')
          .leftJoinAndSelect('project.plan', 'plan')
          .leftJoinAndSelect('auditorAssignment.auditor', 'auditor');

        if (filters.projectId) {
          queryBuilder.andWhere('auditorAssignment.projectId = :projectId', { projectId: filters.projectId });
        }
        if (filters.auditorId) {
          queryBuilder.andWhere('auditorAssignment.auditorId = :auditorId', { auditorId: filters.auditorId });
        }
        if (filters.role) {
          queryBuilder.andWhere('auditorAssignment.role = :role', { role: filters.role });
        }
        if (filters.assignedAtFrom) {
          queryBuilder.andWhere('auditorAssignment.assignedAt >= :assignedAtFrom', { assignedAtFrom: filters.assignedAtFrom });
        }
        if (filters.assignedAtTo) {
          queryBuilder.andWhere('auditorAssignment.assignedAt <= :assignedAtTo', { assignedAtTo: filters.assignedAtTo });
        }

        return this.paginate(params, { where: queryBuilder.getQuery() } as any);
      }
    }

    return this.paginate(params, findOptions);
  }

  async findByProjectIdAndAuditorId(projectId: number, auditorId: number): Promise<AuditorAssignment | null> {
    return this.repository.findOne({
      where: { projectId, auditorId } as any,
      relations: ['auditor'],
    });
  }

  async existsByProjectIdAndAuditorId(projectId: number, auditorId: number, excludeId?: number): Promise<boolean> {
    const queryBuilder = this.repository
      .createQueryBuilder('auditorAssignment')
      .where('auditorAssignment.projectId = :projectId AND auditorAssignment.auditorId = :auditorId', {
        projectId,
        auditorId,
      });

    if (excludeId) {
      queryBuilder.andWhere('auditorAssignment.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  async countByProjectId(projectId: number): Promise<number> {
    return this.repository.count({ where: { projectId } as any });
  }

  async countByAuditorId(auditorId: number): Promise<number> {
    return this.repository.count({ where: { auditorId } as any });
  }

  async updateRole(id: number, role: AuditorRole): Promise<void> {
    await this.repository.update(id, { role });
  }

  async updateWorkload(id: number, workload: number): Promise<void> {
    await this.repository.update(id, { workload });
  }
}

export const auditorAssignmentRepository = new AuditorAssignmentRepository();

export default AuditorAssignmentRepository;
