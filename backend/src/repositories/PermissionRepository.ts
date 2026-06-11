import { Repository, FindManyOptions, Like } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Permission } from '../models/Permission';
import { BaseRepository } from './BaseRepository';
import { QueryParams } from '../types';

export class PermissionRepository extends BaseRepository<Permission> {
  constructor() {
    super(AppDataSource.getRepository(Permission));
  }

  async findByResourceAndAction(resource: string, action: string): Promise<Permission | null> {
    return this.repository.findOne({
      where: { resource, action },
      relations: ['roles'],
    });
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['roles'],
    });
  }

  async findByIdWithRelations(id: number): Promise<Permission | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['roles'],
    });
  }

  async existsByName(name: string): Promise<boolean> {
    return this.exists({ name } as any);
  }

  async existsByResourceAndAction(resource: string, action: string): Promise<boolean> {
    return this.exists({ resource, action } as any);
  }

  async existsByNameExcludingId(name: string, id: number): Promise<boolean> {
    const count = await this.repository.count({
      where: { name, id: Not(id) } as any,
    });
    return count > 0;
  }

  async existsByResourceAndActionExcludingId(
    resource: string,
    action: string,
    id: number
  ): Promise<boolean> {
    const count = await this.repository.count({
      where: { resource, action, id: Not(id) } as any,
    });
    return count > 0;
  }

  async findByResource(resource: string): Promise<Permission[]> {
    return this.repository.find({
      where: { resource, isActive: true },
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async findActivePermissions(): Promise<Permission[]> {
    return this.repository.find({
      where: { isActive: true },
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  async findByRoleId(roleId: number): Promise<Permission[]> {
    return this.repository
      .createQueryBuilder('permission')
      .innerJoin('permission.roles', 'role', 'role.id = :roleId', { roleId })
      .where('permission.isActive = :isActive', { isActive: true })
      .orderBy('permission.resource', 'ASC')
      .addOrderBy('permission.action', 'ASC')
      .getMany();
  }

  async paginateWithSearch(
    params: QueryParams,
    options?: FindManyOptions<Permission>
  ) {
    const findOptions: FindManyOptions<Permission> = {
      ...options,
      relations: ['roles'],
    };

    if (params.search) {
      findOptions.where = [
        { name: Like(`%${params.search}%`) },
        { resource: Like(`%${params.search}%`) },
        { action: Like(`%${params.search}%`) },
        { description: Like(`%${params.search}%`) },
      ] as any;
    }

    return this.paginate(params, findOptions);
  }
}

export const permissionRepository = new PermissionRepository();

export default PermissionRepository;
