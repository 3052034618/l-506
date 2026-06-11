import { userRepository } from '../repositories/UserRepository';
import { roleRepository } from '../repositories/RoleRepository';
import { userRoleRepository } from '../repositories/UserRoleRepository';
import { User } from '../models/User';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors';
import { logger } from '../utils/logger';
import { hashPassword } from '../utils/helpers';

export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  phone?: string;
  nickname?: string;
  roleId?: number;
  roleIds?: number[];
  isActive?: boolean;
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  password?: string;
  phone?: string;
  nickname?: string;
  avatar?: string;
  roleId?: number;
  roleIds?: number[];
  isActive?: boolean;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  nickname: string | null;
  avatar: string | null;
  roleId: number | null;
  role?: {
    id: number;
    name: string;
    code: string;
  };
  roles?: Array<{
    id: number;
    name: string;
    code: string;
  }>;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

class UserService {
  async create(dto: CreateUserDto, operatorId?: number): Promise<UserResponse> {
    const [usernameExists, emailExists] = await Promise.all([
      userRepository.existsByUsername(dto.username),
      userRepository.existsByEmail(dto.email),
    ]);

    if (usernameExists) {
      throw new ConflictError('Username already exists', 'USERNAME_EXISTS');
    }

    if (emailExists) {
      throw new ConflictError('Email already exists', 'EMAIL_EXISTS');
    }

    if (dto.phone) {
      const phoneExists = await userRepository.existsByPhone(dto.phone);
      if (phoneExists) {
        throw new ConflictError('Phone number already exists', 'PHONE_EXISTS');
      }
    }

    if (dto.roleId) {
      const roleExists = await roleRepository.exists({ id: dto.roleId } as any);
      if (!roleExists) {
        throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
      }
    }

    if (dto.roleIds && dto.roleIds.length > 0) {
      const roles = await Promise.all(
        dto.roleIds.map((id) => roleRepository.exists({ id } as any))
      );
      if (roles.some((exists) => !exists)) {
        throw new NotFoundError('One or more roles not found', 'ROLE_NOT_FOUND');
      }
    }

    const user = await userRepository.create({
      username: dto.username,
      email: dto.email,
      password: dto.password,
      phone: dto.phone,
      nickname: dto.nickname,
      roleId: dto.roleId,
      isActive: dto.isActive !== undefined ? dto.isActive : true,
      createdBy: operatorId,
      updatedBy: operatorId,
    });

    if (dto.roleIds && dto.roleIds.length > 0) {
      await userRoleRepository.assignRolesToUser(user.id, dto.roleIds);
    }

    logger.info('User created successfully', { userId: user.id, username: user.username, operatorId });

    return this.mapToResponse(user);
  }

  async findAll(params: QueryParams): Promise<PaginatedResult<UserResponse>> {
    const result = await userRepository.paginate(params, {
      relations: ['role'],
    });

    return {
      data: result.data.map((user) => this.mapToResponse(user)),
      meta: result.meta,
    };
  }

  async findById(id: number): Promise<UserResponse> {
    const user = await userRepository.findByIdWithRelations(id);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const userRoles = await userRoleRepository.findByUserId(id);
    const response = this.mapToResponse(user);
    response.roles = userRoles.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    }));

    return response;
  }

  async update(id: number, dto: UpdateUserDto, operatorId?: number): Promise<UserResponse> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    if (dto.username && dto.username !== user.username) {
      const exists = await userRepository.existsByUsername(dto.username);
      if (exists) {
        throw new ConflictError('Username already exists', 'USERNAME_EXISTS');
      }
    }

    if (dto.email && dto.email !== user.email) {
      const exists = await userRepository.existsByEmail(dto.email);
      if (exists) {
        throw new ConflictError('Email already exists', 'EMAIL_EXISTS');
      }
    }

    if (dto.phone && dto.phone !== user.phone) {
      const exists = await userRepository.existsByPhone(dto.phone);
      if (exists) {
        throw new ConflictError('Phone number already exists', 'PHONE_EXISTS');
      }
    }

    if (dto.roleId) {
      const roleExists = await roleRepository.exists({ id: dto.roleId } as any);
      if (!roleExists) {
        throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
      }
    }

    if (dto.roleIds && dto.roleIds.length > 0) {
      const roles = await Promise.all(
        dto.roleIds.map((rid) => roleRepository.exists({ id: rid } as any))
      );
      if (roles.some((exists) => !exists)) {
        throw new NotFoundError('One or more roles not found', 'ROLE_NOT_FOUND');
      }
    }

    const updateData: any = {
      ...dto,
      updatedBy: operatorId,
    };

    if (dto.password) {
      updateData.password = await hashPassword(dto.password);
    }

    delete updateData.roleIds;

    await userRepository.update(id, updateData);

    if (dto.roleIds) {
      await userRoleRepository.deleteByUserId(id);
      if (dto.roleIds.length > 0) {
        await userRoleRepository.assignRolesToUser(id, dto.roleIds);
      }
    }

    const updatedUser = await userRepository.findByIdWithRelations(id);
    const userRoles = await userRoleRepository.findByUserId(id);
    const response = this.mapToResponse(updatedUser!);
    response.roles = userRoles.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    }));

    logger.info('User updated successfully', { userId: id, operatorId });

    return response;
  }

  async delete(id: number, operatorId?: number): Promise<void> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    await userRoleRepository.deleteByUserId(id);
    await userRepository.delete(id);

    logger.info('User deleted successfully', { userId: id, operatorId });
  }

  async toggleActive(id: number, operatorId?: number): Promise<UserResponse> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    await userRepository.update(id, {
      isActive: !user.isActive,
      updatedBy: operatorId,
    });

    const updatedUser = await userRepository.findById(id);
    logger.info('User active status toggled', { userId: id, isActive: !user.isActive, operatorId });

    return this.mapToResponse(updatedUser!);
  }

  async assignRoles(userId: number, roleIds: number[], operatorId?: number): Promise<UserResponse> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }

    const roles = await Promise.all(
      roleIds.map((id) => roleRepository.exists({ id } as any))
    );
    if (roles.some((exists) => !exists)) {
      throw new NotFoundError('One or more roles not found', 'ROLE_NOT_FOUND');
    }

    await userRoleRepository.deleteByUserId(userId);
    if (roleIds.length > 0) {
      await userRoleRepository.assignRolesToUser(userId, roleIds);
    }

    const updatedUser = await userRepository.findByIdWithRelations(userId);
    const userRoles = await userRoleRepository.findByUserId(userId);
    const response = this.mapToResponse(updatedUser!);
    response.roles = userRoles.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    }));

    logger.info('Roles assigned to user', { userId, roleIds, operatorId });

    return response;
  }

  private mapToResponse(user: User): UserResponse {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar,
      roleId: user.roleId,
      role: user.role
        ? {
            id: user.role.id,
            name: user.role.name,
            code: user.role.code,
          }
        : undefined,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export const userService = new UserService();

export default UserService;
