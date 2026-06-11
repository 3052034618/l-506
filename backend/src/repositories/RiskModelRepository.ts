import { Repository, FindOptionsWhere, Between } from 'typeorm';
import { AppDataSource } from '../config/database';
import { RiskModel } from '../models/RiskModel';
import { BaseRepository } from './BaseRepository';

export class RiskModelRepository extends BaseRepository<RiskModel> {
  constructor() {
    super(AppDataSource.getRepository(RiskModel));
  }

  async findByCode(code: string): Promise<RiskModel | null> {
    return this.repository.findOne({
      where: { code },
      relations: ['creator', 'riskScores'],
    });
  }

  async findActiveModels(): Promise<RiskModel[]> {
    return this.repository.find({
      where: { isActive: true },
      order: { version: 'DESC', createdAt: 'DESC' },
    });
  }

  async findByCreatedBy(createdBy: number): Promise<RiskModel[]> {
    return this.repository.find({
      where: { createdBy, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findLatestByCode(code: string): Promise<RiskModel | null> {
    return this.repository.findOne({
      where: { code, isActive: true },
      order: { version: 'DESC' },
      relations: ['creator'],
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
    isActive?: boolean;
    createdBy?: number;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<FindOptionsWhere<RiskModel>> {
    const where: FindOptionsWhere<RiskModel> = {} as FindOptionsWhere<RiskModel>;

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.createdBy) {
      where.createdBy = filters.createdBy;
    }

    if (filters.startDate && filters.endDate) {
      where.createdAt = Between(filters.startDate, filters.endDate) as any;
    }

    return where;
  }

  async findByIdWithRelations(id: number): Promise<RiskModel | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['creator', 'riskScores'],
    });
  }

  async incrementVersion(id: number): Promise<void> {
    const model = await this.findById(id);
    if (model) {
      await this.repository.update(id, { version: model.version + 1 });
    }
  }
}

export const riskModelRepository = new RiskModelRepository();

export default RiskModelRepository;
