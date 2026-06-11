import { Repository, FindOptionsWhere, Between, In } from 'typeorm';
import { AppDataSource } from '../config/database';
import { BusinessData } from '../models/BusinessData';
import { BaseRepository } from './BaseRepository';

export class BusinessDataRepository extends BaseRepository<BusinessData> {
  constructor() {
    super(AppDataSource.getRepository(BusinessData));
  }

  async findByTargetId(targetId: number): Promise<BusinessData[]> {
    return this.repository.find({
      where: { targetId },
      relations: ['target'],
      order: { collectedAt: 'DESC' },
    });
  }

  async findByDataSource(dataSource: string): Promise<BusinessData[]> {
    return this.repository.find({
      where: { dataSource },
      relations: ['target'],
      order: { collectedAt: 'DESC' },
    });
  }

  async findByDataType(dataType: string): Promise<BusinessData[]> {
    return this.repository.find({
      where: { dataType },
      relations: ['target'],
      order: { collectedAt: 'DESC' },
    });
  }

  async findByDataPeriod(dataPeriod: string): Promise<BusinessData[]> {
    return this.repository.find({
      where: { dataPeriod },
      relations: ['target'],
      order: { collectedAt: 'DESC' },
    });
  }

  async findByExternalId(externalId: string): Promise<BusinessData | null> {
    return this.repository.findOne({
      where: { externalId },
      relations: ['target'],
    });
  }

  async findByTargetAndPeriod(targetId: number, dataPeriod: string): Promise<BusinessData[]> {
    return this.repository.find({
      where: { targetId, dataPeriod },
      relations: ['target'],
      order: { collectedAt: 'DESC' },
    });
  }

  async findByFilters(filters: {
    targetId?: number;
    dataSource?: string;
    dataType?: string;
    dataPeriod?: string;
    startDate?: Date;
    endDate?: Date;
    externalId?: string;
  }): Promise<FindOptionsWhere<BusinessData>> {
    const where: FindOptionsWhere<BusinessData> = {} as FindOptionsWhere<BusinessData>;

    if (filters.targetId) {
      where.targetId = filters.targetId;
    }

    if (filters.dataSource) {
      where.dataSource = filters.dataSource;
    }

    if (filters.dataType) {
      where.dataType = filters.dataType;
    }

    if (filters.dataPeriod) {
      where.dataPeriod = filters.dataPeriod;
    }

    if (filters.externalId) {
      where.externalId = filters.externalId;
    }

    if (filters.startDate && filters.endDate) {
      where.collectedAt = Between(filters.startDate, filters.endDate) as any;
    }

    return where;
  }

  async findByIdWithRelations(id: number): Promise<BusinessData | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['target'],
    });
  }

  async existsByExternalId(externalId: string): Promise<boolean> {
    return this.exists({ externalId } as any);
  }

  async existsByExternalIdAndId(externalId: string, id: number): Promise<boolean> {
    const count = await this.repository.count({
      where: { externalId, id: { $ne: id } as any } as any,
    });
    return count > 0;
  }

  async getStatistics(targetId?: number): Promise<{
    totalCount: number;
    dataSourceCount: Array<{ dataSource: string; count: number }>;
    dataTypeCount: Array<{ dataType: string; count: number }>;
  }> {
    const where: any = {};
    if (targetId) where.targetId = targetId;

    const totalCount = await this.repository.count({ where });

    const dataSourceResult = await this.repository
      .createQueryBuilder('businessData')
      .select('businessData.dataSource', 'dataSource')
      .addSelect('COUNT(*)', 'count')
      .where(where)
      .groupBy('businessData.dataSource')
      .getRawMany();

    const dataTypeResult = await this.repository
      .createQueryBuilder('businessData')
      .select('businessData.dataType', 'dataType')
      .addSelect('COUNT(*)', 'count')
      .where(where)
      .groupBy('businessData.dataType')
      .getRawMany();

    return {
      totalCount,
      dataSourceCount: dataSourceResult.map((r) => ({
        dataSource: r.dataSource,
        count: parseInt(r.count, 10),
      })),
      dataTypeCount: dataTypeResult.map((r) => ({
        dataType: r.dataType,
        count: parseInt(r.count, 10),
      })),
    };
  }

  async bulkUpsert(data: Partial<BusinessData>[]): Promise<BusinessData[]> {
    const entities = this.repository.create(data);
    return await this.repository.save(entities);
  }
}

export const businessDataRepository = new BusinessDataRepository();

export default BusinessDataRepository;
