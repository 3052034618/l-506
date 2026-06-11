import { auditPlanRepository } from '../repositories/AuditPlanRepository';
import { AuditPlan, AuditPlanStatus } from '../models/AuditPlan';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors';
import { QueryParams, PaginatedResult } from '../types';
import { logger } from '../utils/logger';

export interface CreateAuditPlanDto {
  planYear: number;
  title: string;
  description?: string;
  status?: AuditPlanStatus;
  createdBy: number;
}

export interface UpdateAuditPlanDto {
  planYear?: number;
  title?: string;
  description?: string;
  status?: AuditPlanStatus;
  totalProjects?: number;
  approvedBy?: number;
  approvedAt?: Date;
}

export interface AuditPlanFilters {
  planYear?: number;
  status?: AuditPlanStatus;
  createdBy?: number;
  search?: string;
}

class AuditPlanService {
  async create(dto: CreateAuditPlanDto): Promise<AuditPlan> {
    const exists = await auditPlanRepository.existsByYearAndTitle(dto.planYear, dto.title);
    if (exists) {
      throw new ConflictError(
        `Audit plan with title "${dto.title}" already exists for year ${dto.planYear}`,
        'AUDIT_PLAN_EXISTS'
      );
    }

    const currentYear = new Date().getFullYear();
    if (dto.planYear < currentYear - 5 || dto.planYear > currentYear + 5) {
      throw new BadRequestError(
        `Plan year must be between ${currentYear - 5} and ${currentYear + 5}`,
        'INVALID_PLAN_YEAR'
      );
    }

    const auditPlan = await auditPlanRepository.create({
      planYear: dto.planYear,
      title: dto.title,
      description: dto.description,
      status: dto.status || AuditPlanStatus.DRAFT,
      createdBy: dto.createdBy,
      totalProjects: 0,
    });

    logger.info('Audit plan created successfully', {
      auditPlanId: auditPlan.id,
      title: auditPlan.title,
      createdBy: dto.createdBy,
    });

    return auditPlan;
  }

  async findAll(params: QueryParams, filters?: AuditPlanFilters): Promise<PaginatedResult<AuditPlan>> {
    return auditPlanRepository.paginateWithFilters(params, filters);
  }

  async findById(id: number): Promise<AuditPlan> {
    const auditPlan = await auditPlanRepository.findByIdWithRelations(id);
    if (!auditPlan) {
      throw new NotFoundError(`Audit plan with id ${id} not found`, 'AUDIT_PLAN_NOT_FOUND');
    }
    return auditPlan;
  }

  async update(id: number, dto: UpdateAuditPlanDto): Promise<AuditPlan> {
    const existingPlan = await auditPlanRepository.findByIdOrFail(id);

    if (dto.title && dto.planYear !== undefined) {
      const exists = await auditPlanRepository.existsByYearAndTitle(dto.planYear, dto.title, id);
      if (exists) {
        throw new ConflictError(
          `Audit plan with title "${dto.title}" already exists for year ${dto.planYear}`,
          'AUDIT_PLAN_EXISTS'
        );
      }
    } else if (dto.title && dto.planYear === undefined) {
      const exists = await auditPlanRepository.existsByYearAndTitle(existingPlan.planYear, dto.title, id);
      if (exists) {
        throw new ConflictError(
          `Audit plan with title "${dto.title}" already exists for year ${existingPlan.planYear}`,
          'AUDIT_PLAN_EXISTS'
        );
      }
    }

    if (dto.planYear !== undefined) {
      const currentYear = new Date().getFullYear();
      if (dto.planYear < currentYear - 5 || dto.planYear > currentYear + 5) {
        throw new BadRequestError(
          `Plan year must be between ${currentYear - 5} and ${currentYear + 5}`,
          'INVALID_PLAN_YEAR'
        );
      }
    }

    if (dto.status && existingPlan.status === AuditPlanStatus.COMPLETED) {
      throw new BadRequestError(
        'Cannot modify a completed audit plan',
        'COMPLETED_PLAN_MODIFICATION'
      );
    }

    const updatedPlan = await auditPlanRepository.updateAndReturn(id, dto);

    logger.info('Audit plan updated successfully', {
      auditPlanId: id,
      updatedFields: Object.keys(dto),
    });

    return updatedPlan;
  }

  async delete(id: number): Promise<void> {
    const auditPlan = await auditPlanRepository.findByIdOrFail(id);

    if (auditPlan.status !== AuditPlanStatus.DRAFT) {
      throw new BadRequestError(
        'Only draft audit plans can be deleted',
        'DELETE_NON_DRAFT_PLAN'
      );
    }

    if (auditPlan.totalProjects > 0) {
      throw new BadRequestError(
        'Cannot delete audit plan with existing projects',
        'DELETE_PLAN_WITH_PROJECTS'
      );
    }

    await auditPlanRepository.delete(id);

    logger.info('Audit plan deleted successfully', { auditPlanId: id });
  }

  async findByYear(planYear: number): Promise<AuditPlan[]> {
    return auditPlanRepository.findByYear(planYear);
  }

  async findByStatus(status: AuditPlanStatus): Promise<AuditPlan[]> {
    return auditPlanRepository.findByStatus(status);
  }

  async findByCreatedBy(createdBy: number): Promise<AuditPlan[]> {
    return auditPlanRepository.findByCreatedBy(createdBy);
  }

  async approve(id: number, approvedBy: number): Promise<AuditPlan> {
    const auditPlan = await auditPlanRepository.findByIdOrFail(id);

    if (auditPlan.status !== AuditPlanStatus.DRAFT) {
      throw new BadRequestError(
        'Only draft audit plans can be approved',
        'APPROVE_NON_DRAFT_PLAN'
      );
    }

    await auditPlanRepository.approve(id, approvedBy);

    logger.info('Audit plan approved successfully', {
      auditPlanId: id,
      approvedBy,
    });

    return this.findById(id);
  }

  async updateTotalProjects(id: number): Promise<void> {
    const totalProjects = await auditPlanRepository.count({
      where: { id } as any,
      relations: ['projects'],
    }).then(async (plan) => {
      const fullPlan = await auditPlanRepository.findByIdWithRelations(id);
      return fullPlan?.projects?.length || 0;
    });

    await auditPlanRepository.updateTotalProjects(id, totalProjects);
  }
}

export const auditPlanService = new AuditPlanService();

export default AuditPlanService;
