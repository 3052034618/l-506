import { Repository, FindManyOptions } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Role } from '../models/Role';
import { BaseRepository } from './BaseRepository';
import { QueryParams } from '../types';
import { Like } from 'typeorm';

export class RoleRepository extends BaseRepository<Role> {
  constructor() {
    super(AppDataSource.getRepository(Role));
  }

  async findByCode(code: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { code },
      relations: ['permissions'],
    });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async findByIdWithRelations(id: number): Promise<Role | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['permissions', 'users'],
    });
  }

  async existsByCode(code: string): Promise<boolean> {
    return this.exists({ code } as any);
  }

  async existsByName(name: string): Promise<boolean> {
    return this.exists({ name } as any);
  }

  async existsByCodeExcludingId(code: string, id: number): Promise<boolean> {
    const count = await this.repository.count({
      where: { code, id: Not(id) } as any,
    });
    return count > 0;
  }

  async existsByNameExcludingId(name: string, id: number): Promise<boolean> {
    const count = await this.repository.count({
      where: { name, id: Not(id) } as any,
    });
    return count > 0;
  }

  async findActiveRoles(): Promise<Role[]> {
    return this.repository.find({
      where: { isActive: true },
      relations: ['permissions'],
      order: { sortOrder: 'ASC' },
    });
  }

  async paginateWithSearch(
    params: QueryParams,
    options?: FindManyOptions<Role>
  ) {
    const findOptions: FindManyOptions<Role> = {
      ...options,
      relations: ['permissions'],
    };

    if (params.search) {
      findOptions.where = [
        { name: Like(`%${params.search}%`) },
        { code: Like(`%${params.search}%`) },
        { description: Like(`%${params.search}%`) },
      ] as any;
    }

    return this.paginate(params, findOptions);
  }
}

export const roleRepository = new RoleRepository();

export default RoleRepository;
