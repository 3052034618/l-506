import { Repository, FindOptionsWhere, Between, In } from 'typeorm';
import { AppDataSource } from '../config/database';
import { RiskScore } from '../models/RiskScore';
import { BaseRepository } from './BaseRepository';

export class RiskScoreRepository extends BaseRepository<RiskScore> {
  constructor() {
    super(AppDataSource.getRepository(RiskScore));
  }

  async findByTargetId(targetId: number): Promise<RiskScore[]> {
    return this.repository.find({
      where: { targetId },
      relations: ['target', 'model'],
      order: { calculatedAt: 'DESC' },
    });
  }

  async findByModelId(modelId: number): Promise<RiskScore[]> {
    return this.repository.find({
      where: { modelId },
      relations: ['target', 'model'],
      order: { calculatedAt: 'DESC' },
    });
  }

  async findByTargetIdAndPeriod(targetId: number, periodType: string, periodValue: string): Promise<RiskScore | null> {
    return this.repository.findOne({
      where: { targetId, periodType, periodValue },
      relations: ['target', 'model'],
    });
  }

  async findByRiskLevel(riskLevel: string): Promise<RiskScore[]> {
    return this.repository.find({
      where: { riskLevel },
      relations: ['target', 'model'],
      order: { calculatedAt: 'DESC' },
    });
  }

  async findByPeriod(periodType: string, periodValue: string): Promise<RiskScore[]> {
    return this.repository.find({
      where: { periodType, periodValue },
      relations: ['target', 'model'],
      order: { totalScore: 'DESC' },
    });
  }

  async findByFilters(filters: {
    targetId?: number;
    modelId?: number;
    riskLevel?: string;
    periodType?: string;
    periodValue?: string;
    startDate?: Date;
    endDate?: Date;
    minScore?: number;
    maxScore?: number;
  }): Promise<FindOptionsWhere<RiskScore>> {
    const where: FindOptionsWhere<RiskScore> = {} as FindOptionsWhere<RiskScore>;

    if (filters.targetId) {
      where.targetId = filters.targetId;
    }

    if (filters.modelId) {
      where.modelId = filters.modelId;
    }

    if (filters.riskLevel) {
      where.riskLevel = filters.riskLevel;
    }

    if (filters.periodType) {
      where.periodType = filters.periodType;
    }

    if (filters.periodValue) {
      where.periodValue = filters.periodValue;
    }

    if (filters.startDate && filters.endDate) {
      where.calculatedAt = Between(filters.startDate, filters.endDate) as any;
    }

    return where;
  }

  async findByIdWithRelations(id: number): Promise<RiskScore | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['target', 'model'],
    });
  }

  async findLatestByTargetId(targetId: number): Promise<RiskScore | null> {
    return this.repository.findOne({
      where: { targetId },
      relations: ['target', 'model'],
      order: { calculatedAt: 'DESC' },
    });
  }

  async getRiskLevelCount(periodType?: string, periodValue?: string): Promise<Array<{ riskLevel: string; count: number }>> {
    const where: any = {};
    if (periodType) where.periodType = periodType;
    if (periodValue) where.periodValue = periodValue;

    const result = await this.repository
      .createQueryBuilder('riskScore')
      .select('riskScore.riskLevel', 'riskLevel')
      .addSelect('COUNT(*)', 'count')
      .where(where)
      .groupBy('riskScore.riskLevel')
      .getRawMany();

    return result.map((r) => ({
      riskLevel: r.riskLevel,
      count: parseInt(r.count, 10),
    }));
  }

  async getAverageScoreByPeriod(periodType: string, startDate: Date, endDate: Date): Promise<Array<{ periodValue: string; avgScore: number }>> {
    const result = await this.repository
      .createQueryBuilder('riskScore')
      .select('riskScore.periodValue', 'periodValue')
      .addSelect('AVG(riskScore.totalScore)', 'avgScore')
      .where('riskScore.periodType = :periodType', { periodType })
      .andWhere('riskScore.calculatedAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('riskScore.periodValue')
      .orderBy('riskScore.periodValue', 'ASC')
      .getRawMany();

    return result.map((r) => ({
      periodValue: r.periodValue,
      avgScore: parseFloat(r.avgScore),
    }));
  }
}

export const riskScoreRepository = new RiskScoreRepository();

export default RiskScoreRepository;
