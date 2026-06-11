import { auditProjectRepository } from '../repositories/AuditProjectRepository';
import { auditPlanRepository } from '../repositories/AuditPlanRepository';
import { AuditProject } from '../models/AuditProject';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors';
import { QueryParams, PaginatedResult } from '../types';
import { logger } from '../utils/logger';

export interface CreateAuditProjectDto {
  planId: number;
  targetId: number;
  title: string;
  description?: string;
  projectType: string;
  riskLevel: string;
  riskScore?: number;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  createdBy: number;
}

export interface UpdateAuditProjectDto {
  planId?: number;
  targetId?: number;
  title?: string;
  description?: string;
  projectType?: string;
  riskLevel?: string;
  riskScore?: number;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  actualStart?: Date;
  actualEnd?: Date;
}

export interface AuditProjectFilters {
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

class AuditProjectService {
  async create(dto: CreateAuditProjectDto): Promise<AuditProject> {
    const plan = await auditPlanRepository.findById(dto.planId);
    if (!plan) {
      throw new NotFoundError(`Audit plan with id ${dto.planId} not found`, 'AUDIT_PLAN_NOT_FOUND');
    }

    if (dto.startDate && dto.endDate && new Date(dto.startDate) > new Date(dto.endDate)) {
      throw new BadRequestError('Start date cannot be after end date', 'INVALID_DATE_RANGE');
    }

    const auditProject = await auditProjectRepository.create({
      planId: dto.planId,
      targetId: dto.targetId,
      title: dto.title,
      description: dto.description,
      projectType: dto.projectType,
      riskLevel: dto.riskLevel,
      riskScore: dto.riskScore || 0,
      status: dto.status || 'pending',
      startDate: dto.startDate,
      endDate: dto.endDate,
      createdBy: dto.createdBy,
    });

    const totalProjects = await auditProjectRepository.countByPlanId(dto.planId);
    await auditPlanRepository.updateTotalProjects(dto.planId, totalProjects);

    logger.info('Audit project created successfully', {
      auditProjectId: auditProject.id,
      planId: dto.planId,
      title: auditProject.title,
      createdBy: dto.createdBy,
    });

    return auditProject;
  }

  async findAll(params: QueryParams, filters?: AuditProjectFilters): Promise<PaginatedResult<AuditProject>> {
    return auditProjectRepository.paginateWithFilters(params, filters);
  }

  async findById(id: number): Promise<AuditProject> {
    const auditProject = await auditProjectRepository.findByIdWithRelations(id);
    if (!auditProject) {
      throw new NotFoundError(`Audit project with id ${id} not found`, 'AUDIT_PROJECT_NOT_FOUND');
    }
    return auditProject;
  }

  async update(id: number, dto: UpdateAuditProjectDto): Promise<AuditProject> {
    const existingProject = await auditProjectRepository.findByIdOrFail(id);

    if (dto.planId && dto.planId !== existingProject.planId) {
      const plan = await auditPlanRepository.findById(dto.planId);
      if (!plan) {
        throw new NotFoundError(`Audit plan with id ${dto.planId} not found`, 'AUDIT_PLAN_NOT_FOUND');
      }
    }

    if ((dto.startDate || dto.endDate) && dto.startDate && dto.endDate) {
      if (new Date(dto.startDate) > new Date(dto.endDate)) {
        throw new BadRequestError('Start date cannot be after end date', 'INVALID_DATE_RANGE');
      }
    }

    const oldPlanId = existingProject.planId;
    const updatedProject = await auditProjectRepository.updateAndReturn(id, dto);

    if (dto.planId && dto.planId !== oldPlanId) {
      const [oldTotal, newTotal] = await Promise.all([
        auditProjectRepository.countByPlanId(oldPlanId),
        auditProjectRepository.countByPlanId(dto.planId),
      ]);
      await Promise.all([
        auditPlanRepository.updateTotalProjects(oldPlanId, oldTotal),
        auditPlanRepository.updateTotalProjects(dto.planId, newTotal),
      ]);
    }

    logger.info('Audit project updated successfully', {
      auditProjectId: id,
      updatedFields: Object.keys(dto),
    });

    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    const auditProject = await auditProjectRepository.findByIdOrFail(id);

    if (auditProject.status === 'completed') {
      throw new BadRequestError(
        'Cannot delete a completed audit project',
        'DELETE_COMPLETED_PROJECT'
      );
    }

    const planId = auditProject.planId;
    await auditProjectRepository.delete(id);

    const totalProjects = await auditProjectRepository.countByPlanId(planId);
    await auditPlanRepository.updateTotalProjects(planId, totalProjects);

    logger.info('Audit project deleted successfully', { auditProjectId: id });
  }

  async findByPlanId(planId: number): Promise<AuditProject[]> {
    return auditProjectRepository.findByPlanId(planId);
  }

  async findByTargetId(targetId: number): Promise<AuditProject[]> {
    return auditProjectRepository.findByTargetId(targetId);
  }

  async findByRiskLevel(riskLevel: string): Promise<AuditProject[]> {
    return auditProjectRepository.findByRiskLevel(riskLevel);
  }

  async findByStatus(status: string): Promise<AuditProject[]> {
    return auditProjectRepository.findByStatus(status);
  }

  async findByCreatedBy(createdBy: number): Promise<AuditProject[]> {
    return auditProjectRepository.findByCreatedBy(createdBy);
  }

  async updateStatus(id: number, status: string): Promise<AuditProject> {
    const validStatuses = ['pending', 'in_progress', 'on_hold', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestError(`Invalid status. Valid values are: ${validStatuses.join(', ')}`, 'INVALID_STATUS');
    }

    const auditProject = await auditProjectRepository.findByIdOrFail(id);

    if (auditProject.status === 'completed' && status !== 'completed') {
      throw new BadRequestError('Cannot revert status from completed', 'REVERT_COMPLETED_STATUS');
    }

    await auditProjectRepository.updateStatus(id, status);

    if (status === 'in_progress' && !auditProject.actualStart) {
      await auditProjectRepository.update(id, { actualStart: new Date() } as any);
    }

    if (status === 'completed' && !auditProject.actualEnd) {
      await auditProjectRepository.update(id, { actualEnd: new Date() } as any);
    }

    logger.info('Audit project status updated', {
      auditProjectId: id,
      oldStatus: auditProject.status,
      newStatus: status,
    });

    return this.findById(id);
  }

  async updateRiskScore(id: number, riskScore: number, riskLevel: string): Promise<AuditProject> {
    if (riskScore < 0 || riskScore > 100) {
      throw new BadRequestError('Risk score must be between 0 and 100', 'INVALID_RISK_SCORE');
    }

    const validRiskLevels = ['low', 'medium', 'high', 'critical'];
    if (!validRiskLevels.includes(riskLevel)) {
      throw new BadRequestError(`Invalid risk level. Valid values are: ${validRiskLevels.join(', ')}`, 'INVALID_RISK_LEVEL');
    }

    await auditProjectRepository.updateRiskScore(id, riskScore, riskLevel);

    logger.info('Audit project risk score updated', {
      auditProjectId: id,
      riskScore,
      riskLevel,
    });

    return this.findById(id);
  }

  async getProjectStats(planId: number) {
    const [total, pending, inProgress, completed, onHold, cancelled] = await Promise.all([
      auditProjectRepository.countByPlanId(planId),
      auditProjectRepository.countByStatusAndPlanId(planId, 'pending'),
      auditProjectRepository.countByStatusAndPlanId(planId, 'in_progress'),
      auditProjectRepository.countByStatusAndPlanId(planId, 'completed'),
      auditProjectRepository.countByStatusAndPlanId(planId, 'on_hold'),
      auditProjectRepository.countByStatusAndPlanId(planId, 'cancelled'),
    ]);

    return {
      total,
      byStatus: {
        pending,
        in_progress: inProgress,
        completed,
        on_hold: onHold,
        cancelled,
      },
    };
  }
}

export const auditProjectService = new AuditProjectService();

export default AuditProjectService;
