import { businessDataRepository } from '../repositories/BusinessDataRepository';
import { BusinessData } from '../models/BusinessData';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { FindManyOptions } from 'typeorm';

export interface CreateBusinessDataDto {
  targetId: number;
  dataSource: string;
  dataType: string;
  dataPeriod: string;
  dataContent: Record<string, any>;
  externalId?: string;
  collectedAt?: Date;
}

export interface UpdateBusinessDataDto {
  targetId?: number;
  dataSource?: string;
  dataType?: string;
  dataPeriod?: string;
  dataContent?: Record<string, any>;
  externalId?: string;
  collectedAt?: Date;
}

export interface BusinessDataQueryParams extends QueryParams {
  targetId?: number;
  dataSource?: string;
  dataType?: string;
  dataPeriod?: string;
  startDate?: string;
  endDate?: string;
  externalId?: string;
}

class BusinessDataService {
  async create(dto: CreateBusinessDataDto, userId: number): Promise<BusinessData> {
    if (dto.externalId) {
      const existing = await businessDataRepository.findByExternalId(dto.externalId);
      if (existing) {
        throw new ConflictError('Business data with this external ID already exists', 'EXTERNAL_ID_EXISTS');
      }
    }

    const businessData = await businessDataRepository.create({
      ...dto,
      collectedAt: dto.collectedAt || new Date(),
      createdBy: userId,
      updatedBy: userId,
    });

    logger.info('Business data created successfully', { businessDataId: businessData.id, targetId: dto.targetId, userId });

    return businessData;
  }

  async findAll(params: BusinessDataQueryParams): Promise<PaginatedResult<BusinessData>> {
    const where: any = {};

    if (params.targetId) {
      where.targetId = params.targetId;
    }

    if (params.dataSource) {
      where.dataSource = params.dataSource;
    }

    if (params.dataType) {
      where.dataType = params.dataType;
    }

    if (params.dataPeriod) {
      where.dataPeriod = params.dataPeriod;
    }

    if (params.externalId) {
      where.externalId = params.externalId;
    }

    if (params.startDate && params.endDate) {
      where.collectedAt = {
        $gte: new Date(params.startDate),
        $lte: new Date(params.endDate),
      };
    }

    const options: FindManyOptions<BusinessData> = {
      where,
      relations: ['target'],
    };

    return await businessDataRepository.paginate(params, options);
  }

  async findById(id: number): Promise<BusinessData> {
    const businessData = await businessDataRepository.findByIdWithRelations(id);
    if (!businessData) {
      throw new NotFoundError('Business data not found', 'NOT_FOUND');
    }
    return businessData;
  }

  async update(id: number, dto: UpdateBusinessDataDto, userId: number): Promise<BusinessData> {
    const businessData = await businessDataRepository.findById(id);
    if (!businessData) {
      throw new NotFoundError('Business data not found', 'NOT_FOUND');
    }

    if (dto.externalId && dto.externalId !== businessData.externalId) {
      const existing = await businessDataRepository.existsByExternalIdAndId(dto.externalId, id);
      if (existing) {
        throw new ConflictError('Business data with this external ID already exists', 'EXTERNAL_ID_EXISTS');
      }
    }

    const updated = await businessDataRepository.updateAndReturn(id, {
      ...dto,
      updatedBy: userId,
    });

    logger.info('Business data updated successfully', { businessDataId: id, userId });

    return updated;
  }

  async delete(id: number, userId: number): Promise<void> {
    const businessData = await businessDataRepository.findById(id);
    if (!businessData) {
      throw new NotFoundError('Business data not found', 'NOT_FOUND');
    }

    await businessDataRepository.delete(id);

    logger.info('Business data deleted successfully', { businessDataId: id, userId });
  }

  async findByTargetId(targetId: number): Promise<BusinessData[]> {
    return await businessDataRepository.findByTargetId(targetId);
  }

  async findByDataSource(dataSource: string): Promise<BusinessData[]> {
    return await businessDataRepository.findByDataSource(dataSource);
  }

  async findByDataType(dataType: string): Promise<BusinessData[]> {
    return await businessDataRepository.findByDataType(dataType);
  }

  async findByDataPeriod(dataPeriod: string): Promise<BusinessData[]> {
    return await businessDataRepository.findByDataPeriod(dataPeriod);
  }

  async findByTargetAndPeriod(targetId: number, dataPeriod: string): Promise<BusinessData[]> {
    return await businessDataRepository.findByTargetAndPeriod(targetId, dataPeriod);
  }

  async findByExternalId(externalId: string): Promise<BusinessData> {
    const businessData = await businessDataRepository.findByExternalId(externalId);
    if (!businessData) {
      throw new NotFoundError('Business data not found', 'NOT_FOUND');
    }
    return businessData;
  }

  async getStatistics(targetId?: number): Promise<{
    totalCount: number;
    dataSourceCount: Array<{ dataSource: string; count: number }>;
    dataTypeCount: Array<{ dataType: string; count: number }>;
  }> {
    return await businessDataRepository.getStatistics(targetId);
  }

  async bulkCreate(dtos: CreateBusinessDataDto[], userId: number): Promise<BusinessData[]> {
    const data = dtos.map(dto => ({
      ...dto,
      collectedAt: dto.collectedAt || new Date(),
      createdBy: userId,
      updatedBy: userId,
    }));

    const result = await businessDataRepository.bulkCreate(data);

    logger.info('Bulk business data created', { count: data.length, userId });

    return result;
  }

  async bulkUpsert(dtos: CreateBusinessDataDto[], userId: number): Promise<BusinessData[]> {
    const data = dtos.map(dto => ({
      ...dto,
      collectedAt: dto.collectedAt || new Date(),
      createdBy: userId,
      updatedBy: userId,
    }));

    const result = await businessDataRepository.bulkUpsert(data);

    logger.info('Bulk business data upserted', { count: data.length, userId });

    return result;
  }
}

export const businessDataService = new BusinessDataService();

export default BusinessDataService;
