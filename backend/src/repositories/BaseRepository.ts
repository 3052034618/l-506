import { Repository, DeepPartial, FindManyOptions, FindOneOptions, DeleteResult, UpdateResult, FindOptionsWhere } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { BadRequestError, NotFoundError } from '../utils/errors';
import { QueryParams, PaginatedResult } from '../types';
import { config } from '../config';

export abstract class BaseRepository<T> {
  protected repository: Repository<T>;

  constructor(repository: Repository<T>) {
    this.repository = repository;
  }

  async create(data: DeepPartial<T>): Promise<T> {
    try {
      const entity = this.repository.create(data);
      return await this.repository.save(entity);
    } catch (error) {
      throw new BadRequestError('Failed to create entity', 'CREATE_FAILED', error.message);
    }
  }

  async save(entity: T): Promise<T> {
    try {
      return await this.repository.save(entity);
    } catch (error) {
      throw new BadRequestError('Failed to save entity', 'SAVE_FAILED', error.message);
    }
  }

  async findAll(options?: FindManyOptions<T>): Promise<T[]> {
    return await this.repository.find(options);
  }

  async findById(id: number | string, options?: FindOneOptions<T>): Promise<T | null> {
    return await this.repository.findOne({
      ...options,
      where: { id } as FindOptionsWhere<T>,
    } as FindOneOptions<T>);
  }

  async findByIdOrFail(id: number | string, options?: FindOneOptions<T>): Promise<T> {
    const entity = await this.findById(id, options);
    if (!entity) {
      throw new NotFoundError(`Entity with id ${id} not found`, 'NOT_FOUND');
    }
    return entity;
  }

  async findOne(options: FindOneOptions<T>): Promise<T | null> {
    return await this.repository.findOne(options);
  }

  async findOneOrFail(options: FindOneOptions<T>): Promise<T> {
    const entity = await this.findOne(options);
    if (!entity) {
      throw new NotFoundError('Entity not found', 'NOT_FOUND');
    }
    return entity;
  }

  async update(id: number | string, data: QueryDeepPartialEntity<T>): Promise<UpdateResult> {
    try {
      return await this.repository.update(id, data);
    } catch (error) {
      throw new BadRequestError('Failed to update entity', 'UPDATE_FAILED', error.message);
    }
  }

  async updateAndReturn(id: number | string, data: DeepPartial<T>): Promise<T> {
    await this.update(id, data as QueryDeepPartialEntity<T>);
    return this.findByIdOrFail(id);
  }

  async delete(id: number | string): Promise<DeleteResult> {
    try {
      return await this.repository.delete(id);
    } catch (error) {
      throw new BadRequestError('Failed to delete entity', 'DELETE_FAILED', error.message);
    }
  }

  async softDelete(id: number | string): Promise<UpdateResult> {
    try {
      return await this.repository.softDelete(id);
    } catch (error) {
      throw new BadRequestError('Failed to soft delete entity', 'SOFT_DELETE_FAILED', error.message);
    }
  }

  async count(options?: FindManyOptions<T>): Promise<number> {
    return await this.repository.count(options);
  }

  async exists(where: FindOptionsWhere<T>): Promise<boolean> {
    const count = await this.repository.count({ where } as FindManyOptions<T>);
    return count > 0;
  }

  async paginate(
    params: QueryParams,
    options?: FindManyOptions<T>
  ): Promise<PaginatedResult<T>> {
    const page = params.page || 1;
    const pageSize = Math.min(params.pageSize || config.pagination.defaultPageSize, config.pagination.maxPageSize);
    const skip = (page - 1) * pageSize;

    const findOptions: FindManyOptions<T> = {
      ...options,
      skip,
      take: pageSize,
    };

    if (params.sortBy) {
      findOptions.order = {
        [params.sortBy]: params.sortOrder || 'DESC',
      } as any;
    }

    const [data, total] = await this.repository.findAndCount(findOptions);
    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    };
  }

  async bulkCreate(data: DeepPartial<T>[]): Promise<T[]> {
    try {
      const entities = this.repository.create(data);
      return await this.repository.save(entities);
    } catch (error) {
      throw new BadRequestError('Failed to bulk create entities', 'BULK_CREATE_FAILED', error.message);
    }
  }

  async bulkUpdate(ids: (number | string)[], data: QueryDeepPartialEntity<T>): Promise<UpdateResult> {
    try {
      return await this.repository.update(ids, data);
    } catch (error) {
      throw new BadRequestError('Failed to bulk update entities', 'BULK_UPDATE_FAILED', error.message);
    }
  }

  async bulkDelete(ids: (number | string)[]): Promise<DeleteResult> {
    try {
      return await this.repository.delete(ids);
    } catch (error) {
      throw new BadRequestError('Failed to bulk delete entities', 'BULK_DELETE_FAILED', error.message);
    }
  }

  getRepository(): Repository<T> {
    return this.repository;
  }
}

export default BaseRepository;
