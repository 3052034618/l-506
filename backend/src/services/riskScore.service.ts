import { riskScoreRepository } from '../repositories/RiskScoreRepository';
import { RiskScore } from '../models/RiskScore';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { FindManyOptions } from 'typeorm';

export interface CreateRiskScoreDto {
  targetId: number;
  modelId: number;
  periodType?: string;
  periodValue: string;
  totalScore: number;
  riskLevel: string;
  detailScores?: Record<string, any>;
  calculatedAt?: Date;
}

export interface UpdateRiskScoreDto {
  targetId?: number;
  modelId?: number;
  periodType?: string;
  periodValue?: string;
  totalScore?: number;
  riskLevel?: string;
  detailScores?: Record<string, any>;
  calculatedAt?: Date;
}

export interface RiskScoreQueryParams extends QueryParams {
  targetId?: number;
  modelId?: number;
  riskLevel?: string;
  periodType?: string;
  periodValue?: string;
  startDate?: string;
  endDate?: string;
  minScore?: number;
  maxScore?: number;
}

class RiskScoreService {
  async create(dto: CreateRiskScoreDto, userId: number): Promise<RiskScore> {
    const existing = await riskScoreRepository.findByTargetIdAndPeriod(
      dto.targetId,
      dto.periodType || 'year',
      dto.periodValue
    );
    if (existing) {
      throw new ConflictError(
      'Risk score already exists for this target and period',
      'SCORE_EXISTS'
    );
    }

    const riskScore = await riskScoreRepository.create({
      ...dto,
      periodType: dto.periodType || 'year',
      calculatedAt: dto.calculatedAt || new Date(),
      createdBy: userId,
      updatedBy: userId,
    });

    logger.info('Risk score created successfully', { riskScoreId: riskScore.id, targetId: dto.targetId, userId });

    return riskScore;
  }

  async findAll(params: RiskScoreQueryParams): Promise<PaginatedResult<RiskScore>> {
    const where: any = {};

    if (params.targetId) {
      where.targetId = params.targetId;
    }

    if (params.modelId) {
      where.modelId = params.modelId;
    }

    if (params.riskLevel) {
      where.riskLevel = params.riskLevel;
    }

    if (params.periodType) {
      where.periodType = params.periodType;
    }

    if (params.periodValue) {
      where.periodValue = params.periodValue;
    }

    if (params.startDate && params.endDate) {
      where.calculatedAt = {
        $gte: new Date(params.startDate),
        $lte: new Date(params.endDate),
      };
    }

    const options: FindManyOptions<RiskScore> = {
      where,
      relations: ['target', 'model'],
    };

    return await riskScoreRepository.paginate(params, options);
  }

  async findById(id: number): Promise<RiskScore> {
    const riskScore = await riskScoreRepository.findByIdWithRelations(id);
    if (!riskScore) {
      throw new NotFoundError('Risk score not found', 'NOT_FOUND');
    }
    return riskScore;
  }

  async update(id: number, dto: UpdateRiskScoreDto, userId: number): Promise<RiskScore> {
    const riskScore = await riskScoreRepository.findById(id);
    if (!riskScore) {
      throw new NotFoundError('Risk score not found', 'NOT_FOUND');
    }

    if (dto.targetId || dto.periodType || dto.periodValue) {
      const targetId = dto.targetId || riskScore.targetId;
      const periodType = dto.periodType || riskScore.periodType;
      const periodValue = dto.periodValue || riskScore.periodValue;

      if (targetId !== riskScore.targetId || periodType !== riskScore.periodType || periodValue !== riskScore.periodValue) {
        const existing = await riskScoreRepository.findByTargetIdAndPeriod(targetId, periodType, periodValue);
        if (existing && existing.id !== id) {
          throw new ConflictError(
          'Risk score already exists for this target and period',
          'SCORE_EXISTS'
        );
        }
      }
    }

    const updated = await riskScoreRepository.updateAndReturn(id, {
      ...dto,
      updatedBy: userId,
    });

    logger.info('Risk score updated successfully', { riskScoreId: id, userId });

    return updated;
  }

  async delete(id: number, userId: number): Promise<void> {
    const riskScore = await riskScoreRepository.findById(id);
    if (!riskScore) {
      throw new NotFoundError('Risk score not found', 'NOT_FOUND');
    }

    await riskScoreRepository.delete(id);

    logger.info('Risk score deleted successfully', { riskScoreId: id, userId });
  }

  async findByTargetId(targetId: number): Promise<RiskScore[]> {
    return await riskScoreRepository.findByTargetId(targetId);
  }

  async findByModelId(modelId: number): Promise<RiskScore[]> {
    return await riskScoreRepository.findByModelId(modelId);
  }

  async findByRiskLevel(riskLevel: string): Promise<RiskScore[]> {
    return await riskScoreRepository.findByRiskLevel(riskLevel);
  }

  async findByPeriod(periodType: string, periodValue: string): Promise<RiskScore[]> {
    return await riskScoreRepository.findByPeriod(periodType, periodValue);
  }

  async findLatestByTargetId(targetId: number): Promise<RiskScore> {
    const riskScore = await riskScoreRepository.findLatestByTargetId(targetId);
    if (!riskScore) {
      throw new NotFoundError('Risk score not found', 'NOT_FOUND');
    }
    return riskScore;
  }

  async calculateRiskLevel(score: number, thresholds: Record<string, any>): string {
    if (score >= thresholds.high) return 'high';
    if (score >= thresholds.medium) return 'medium';
    return 'low';
  }

  async getRiskLevelCount(periodType?: string, periodValue?: string): Promise<Array<{ riskLevel: string; count: number }>> {
    return await riskScoreRepository.getRiskLevelCount(periodType, periodValue);
  }

  async getAverageScoreByPeriod(periodType: string, startDate: string, endDate: string): Promise<Array<{ periodValue: string; avgScore: number }>> {
    return await riskScoreRepository.getAverageScoreByPeriod(
      periodType,
      new Date(startDate),
      new Date(endDate)
    );
  }

  async bulkCreate(dtos: CreateRiskScoreDto[], userId: number): Promise<RiskScore[]> {
    const scores = dtos.map(dto => ({
      ...dto,
      periodType: dto.periodType || 'year',
      calculatedAt: dto.calculatedAt || new Date(),
      createdBy: userId,
      updatedBy: userId,
    }));

    const result = await riskScoreRepository.bulkCreate(scores);

    logger.info('Bulk risk scores created', { count: scores.length, userId });

    return result;
  }
}

export const riskScoreService = new RiskScoreService();

export default RiskScoreService;
