import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { UserRole } from '../models/UserRole';
import { BaseRepository } from './BaseRepository';

export class UserRoleRepository extends BaseRepository<UserRole> {
  constructor() {
    super(AppDataSource.getRepository(UserRole));
  }

  async findByUserId(userId: number): Promise<UserRole[]> {
    return this.repository.find({
      where: { userId },
      relations: ['role'],
    });
  }

  async findByRoleId(roleId: number): Promise<UserRole[]> {
    return this.repository.find({
      where: { roleId },
      relations: ['user'],
    });
  }

  async findByUserIdAndRoleId(userId: number, roleId: number): Promise<UserRole | null> {
    return this.repository.findOne({
      where: { userId, roleId },
    });
  }

  async existsByUserIdAndRoleId(userId: number, roleId: number): Promise<boolean> {
    return this.exists({ userId, roleId } as any);
  }

  async deleteByUserId(userId: number): Promise<void> {
    await this.repository.delete({ userId } as any);
  }

  async deleteByRoleId(roleId: number): Promise<void> {
    await this.repository.delete({ roleId } as any);
  }

  async deleteByUserIdAndRoleId(userId: number, roleId: number): Promise<void> {
    await this.repository.delete({ userId, roleId } as any);
  }

  async assignRolesToUser(userId: number, roleIds: number[]): Promise<UserRole[]> {
    const userRoles = roleIds.map((roleId) => ({
      userId,
      roleId,
    }));
    const entities = this.repository.create(userRoles);
    return this.repository.save(entities);
  }
}

export const userRoleRepository = new UserRoleRepository();

export default UserRoleRepository;
