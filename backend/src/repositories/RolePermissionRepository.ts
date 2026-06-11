import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { RolePermission } from '../models/RolePermission';
import { BaseRepository } from './BaseRepository';

export class RolePermissionRepository extends BaseRepository<RolePermission> {
  constructor() {
    super(AppDataSource.getRepository(RolePermission));
  }

  async findByRoleId(roleId: number): Promise<RolePermission[]> {
    return this.repository.find({
      where: { roleId },
      relations: ['permission'],
    });
  }

  async findByPermId(permId: number): Promise<RolePermission[]> {
    return this.repository.find({
      where: { permId },
      relations: ['role'],
    });
  }

  async findByRoleIdAndPermId(roleId: number, permId: number): Promise<RolePermission | null> {
    return this.repository.findOne({
      where: { roleId, permId },
    });
  }

  async existsByRoleIdAndPermId(roleId: number, permId: number): Promise<boolean> {
    return this.exists({ roleId, permId } as any);
  }

  async deleteByRoleId(roleId: number): Promise<void> {
    await this.repository.delete({ roleId } as any);
  }

  async deleteByPermId(permId: number): Promise<void> {
    await this.repository.delete({ permId } as any);
  }

  async deleteByRoleIdAndPermId(roleId: number, permId: number): Promise<void> {
    await this.repository.delete({ roleId, permId } as any);
  }

  async assignPermissionsToRole(roleId: number, permIds: number[]): Promise<RolePermission[]> {
    const rolePermissions = permIds.map((permId) => ({
      roleId,
      permId,
    }));
    const entities = this.repository.create(rolePermissions);
    return this.repository.save(entities);
  }
}

export const rolePermissionRepository = new RolePermissionRepository();

export default RolePermissionRepository;
