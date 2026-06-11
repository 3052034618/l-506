import { riskModelRepository } from '../repositories/RiskModelRepository';
import { RiskModel } from '../models/RiskModel';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { FindManyOptions, Like } from 'typeorm';

export interface CreateRiskModelDto {
  name: string;
  code: string;
  description?: string;
  weightConfig: Record<string, any>;
  scoringRules: Record<string, any>;
  riskThresholds: Record<string, any>;
  isActive?: boolean;
}

export interface UpdateRiskModelDto {
  name?: string;
  code?: string;
  description?: string;
  weightConfig?: Record<string, any>;
  scoringRules?: Record<string, any>;
  riskThresholds?: Record<string, any>;
  isActive?: boolean;
}

export interface RiskModelQueryParams extends QueryParams {
  isActive?: boolean;
  createdBy?: number;
  startDate?: string;
  endDate?: string;
}

class RiskModelService {
  async create(dto: CreateRiskModelDto, userId: number): Promise<RiskModel> {
    const codeExists = await riskModelRepository.existsByCode(dto.code);
    if (codeExists) {
      throw new ConflictError('Risk model code already exists', 'CODE_EXISTS');
    }

    const riskModel = await riskModelRepository.create({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
      version: 1,
    });

    logger.info('Risk model created successfully', { riskModelId: riskModel.id, code: riskModel.code, userId });

    return riskModel;
  }

  async findAll(params: RiskModelQueryParams): Promise<PaginatedResult<RiskModel>> {
    const where: any = {};

    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    if (params.createdBy) {
      where.createdBy = params.createdBy;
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

    const options: FindManyOptions<RiskModel> = {
      where,
      relations: ['creator'],
    };

    return await riskModelRepository.paginate(params, options);
  }

  async findById(id: number): Promise<RiskModel> {
    const riskModel = await riskModelRepository.findByIdWithRelations(id);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }
    return riskModel;
  }

  async update(id: number, dto: UpdateRiskModelDto, userId: number): Promise<RiskModel> {
    const riskModel = await riskModelRepository.findById(id);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }

    if (dto.code && dto.code !== riskModel.code) {
      const codeExists = await riskModelRepository.existsByCodeAndId(dto.code, id);
      if (codeExists) {
        throw new ConflictError('Risk model code already exists', 'CODE_EXISTS');
      }
    }

    const hasConfigChanged = dto.weightConfig || dto.scoringRules || dto.riskThresholds;

    const updated = await riskModelRepository.updateAndReturn(id, {
      ...dto,
      updatedBy: userId,
    });

    if (hasConfigChanged) {
      await riskModelRepository.incrementVersion(id);
      const refreshed = await riskModelRepository.findById(id);
      if (refreshed) {
        Object.assign(updated, refreshed);
      }
    }

    logger.info('Risk model updated successfully', { riskModelId: id, userId });

    return updated;
  }

  async delete(id: number, userId: number): Promise<void> {
    const riskModel = await riskModelRepository.findById(id);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }

    await riskModelRepository.delete(id);

    logger.info('Risk model deleted successfully', { riskModelId: id, userId });
  }

  async findActiveModels(): Promise<RiskModel[]> {
    return await riskModelRepository.findActiveModels();
  }

  async findByCreatedBy(createdBy: number): Promise<RiskModel[]> {
    return await riskModelRepository.findByCreatedBy(createdBy);
  }

  async findByCode(code: string): Promise<RiskModel> {
    const riskModel = await riskModelRepository.findByCode(code);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }
    return riskModel;
  }

  async findLatestByCode(code: string): Promise<RiskModel> {
    const riskModel = await riskModelRepository.findLatestByCode(code);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }
    return riskModel;
  }

  async toggleActive(id: number, userId: number): Promise<RiskModel> {
    const riskModel = await riskModelRepository.findById(id);
    if (!riskModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }

    const updated = await riskModelRepository.updateAndReturn(id, {
      isActive: !riskModel.isActive,
      updatedBy: userId,
    });

    logger.info('Risk model active status toggled', { riskModelId: id, isActive: updated.isActive, userId });

    return updated;
  }

  async createNewVersion(id: number, userId: number): Promise<RiskModel> {
    const existingModel = await riskModelRepository.findById(id);
    if (!existingModel) {
      throw new NotFoundError('Risk model not found', 'NOT_FOUND');
    }

    const newVersion = await riskModelRepository.create({
      name: existingModel.name,
      code: existingModel.code,
      description: existingModel.description,
      weightConfig: existingModel.weightConfig,
      scoringRules: existingModel.scoringRules,
      riskThresholds: existingModel.riskThresholds,
      isActive: true,
      createdBy: userId,
      updatedBy: userId,
      version: existingModel.version + 1,
    });

    await riskModelRepository.update(id, { isActive: false, updatedBy: userId });

    logger.info('Risk model new version created', { riskModelId: newVersion.id, version: newVersion.version, userId });

    return newVersion;
  }
}

export const riskModelService = new RiskModelService();

export default RiskModelService;
