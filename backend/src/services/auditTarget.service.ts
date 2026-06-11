import { auditTargetRepository } from '../repositories/AuditTargetRepository';
import { AuditTarget } from '../models/AuditTarget';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { FindManyOptions, Like } from 'typeorm';

export interface CreateAuditTargetDto {
  name: string;
  code: string;
  type: string;
  department?: string;
  manager?: string;
  managerContact?: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateAuditTargetDto {
  name?: string;
  code?: string;
  type?: string;
  department?: string;
  manager?: string;
  managerContact?: string;
  description?: string;
  isActive?: boolean;
}

export interface AuditTargetQueryParams extends QueryParams {
  type?: string;
  department?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
}

class AuditTargetService {
  async create(dto: CreateAuditTargetDto, userId: number): Promise<AuditTarget> {
    const codeExists = await auditTargetRepository.existsByCode(dto.code);
    if (codeExists) {
      throw new ConflictError('Audit target code already exists', 'CODE_EXISTS');
    }

    const auditTarget = await auditTargetRepository.create({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
    });

    logger.info('Audit target created successfully', { auditTargetId: auditTarget.id, code: auditTarget.code, userId });

    return auditTarget;
  }

  async findAll(params: AuditTargetQueryParams): Promise<PaginatedResult<AuditTarget>> {
    const where: any = {};

    if (params.type) {
      where.type = params.type;
    }

    if (params.department) {
      where.department = params.department;
    }

    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    if (params.startDate && params.endDate) {
      where.createdAt = {
        $gte: new Date(params.startDate),
        $lte: new Date(params.endDate),
      };
    }

    if (params.search) {
      where.name = Like(`%${params.search}%`);
    }

    const options: FindManyOptions<AuditTarget> = {
      where,
      relations: ['riskScores', 'businessData'],
    };

    return await auditTargetRepository.paginate(params, options);
  }

  async findById(id: number): Promise<AuditTarget> {
    const auditTarget = await auditTargetRepository.findByIdWithRelations(id);
    if (!auditTarget) {
      throw new NotFoundError('Audit target not found', 'NOT_FOUND');
    }
    return auditTarget;
  }

  async update(id: number, dto: UpdateAuditTargetDto, userId: number): Promise<AuditTarget> {
    const auditTarget = await auditTargetRepository.findById(id);
    if (!auditTarget) {
      throw new NotFoundError('Audit target not found', 'NOT_FOUND');
    }

    if (dto.code && dto.code !== auditTarget.code) {
      const codeExists = await auditTargetRepository.existsByCodeAndId(dto.code, id);
      if (codeExists) {
        throw new ConflictError('Audit target code already exists', 'CODE_EXISTS');
      }
    }

    const updated = await auditTargetRepository.updateAndReturn(id, {
      ...dto,
      updatedBy: userId,
    });

    logger.info('Audit target updated successfully', { auditTargetId: id, userId });

    return updated;
  }

  async delete(id: number, userId: number): Promise<void> {
    const auditTarget = await auditTargetRepository.findById(id);
    if (!auditTarget) {
      throw new NotFoundError('Audit target not found', 'NOT_FOUND');
    }

    await auditTargetRepository.delete(id);

    logger.info('Audit target deleted successfully', { auditTargetId: id, userId });
  }

  async findByType(type: string): Promise<AuditTarget[]> {
    return await auditTargetRepository.findByType(type);
  }

  async findByDepartment(department: string): Promise<AuditTarget[]> {
    return await auditTargetRepository.findByDepartment(department);
  }

  async findActiveTargets(): Promise<AuditTarget[]> {
    return await auditTargetRepository.findActiveTargets();
  }

  async findByCode(code: string): Promise<AuditTarget> {
    const auditTarget = await auditTargetRepository.findByCode(code);
    if (!auditTarget) {
      throw new NotFoundError('Audit target not found', 'NOT_FOUND');
    }
    return auditTarget;
  }

  async toggleActive(id: number, userId: number): Promise<AuditTarget> {
    const auditTarget = await auditTargetRepository.findById(id);
    if (!auditTarget) {
      throw new NotFoundError('Audit target not found', 'NOT_FOUND');
    }

    const updated = await auditTargetRepository.updateAndReturn(id, {
      isActive: !auditTarget.isActive,
      updatedBy: userId,
    });

    logger.info('Audit target active status toggled', { auditTargetId: id, isActive: updated.isActive, userId });

    return updated;
  }
}

export const auditTargetService = new AuditTargetService();

export default AuditTargetService;
