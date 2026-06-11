import { roleRepository } from '../repositories/RoleRepository';
import { permissionRepository } from '../repositories/PermissionRepository';
import { rolePermissionRepository } from '../repositories/RolePermissionRepository';
import { userRoleRepository } from '../repositories/UserRoleRepository';
import { Role } from '../models/Role';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';

export interface CreateRoleDto {
  name: string;
  code: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
  permissionIds?: number[];
}

export interface UpdateRoleDto {
  name?: string;
  code?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
  permissionIds?: number[];
}

export interface RoleResponse {
  id: number;
  name: string;
  code: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  permissions?: Array<{
    id: number;
    name: string;
    resource: string;
    action: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

class RoleService {
  async create(dto: CreateRoleDto, operatorId?: number): Promise<RoleResponse> {
    const [nameExists, codeExists] = await Promise.all([
      roleRepository.existsByName(dto.name),
      roleRepository.existsByCode(dto.code),
    ]);

    if (nameExists) {
      throw new ConflictError('Role name already exists', 'ROLE_NAME_EXISTS');
    }

    if (codeExists) {
      throw new ConflictError('Role code already exists', 'ROLE_CODE_EXISTS');
    }

    if (dto.permissionIds && dto.permissionIds.length > 0) {
      const permissions = await Promise.all(
        dto.permissionIds.map((id) => permissionRepository.exists({ id } as any))
      );
      if (permissions.some((exists) => !exists)) {
        throw new NotFoundError('One or more permissions not found', 'PERMISSION_NOT_FOUND');
      }
    }

    const role = await roleRepository.create({
      name: dto.name,
      code: dto.code,
      description: dto.description,
      sortOrder: dto.sortOrder || 0,
      isActive: dto.isActive !== undefined ? dto.isActive : true,
      createdBy: operatorId,
      updatedBy: operatorId,
    });

    if (dto.permissionIds && dto.permissionIds.length > 0) {
      await rolePermissionRepository.assignPermissionsToRole(role.id, dto.permissionIds);
    }

    logger.info('Role created successfully', { roleId: role.id, roleName: role.name, operatorId });

    return this.mapToResponse(role);
  }

  async findAll(params: QueryParams): Promise<PaginatedResult<RoleResponse>> {
    const result = await roleRepository.paginateWithSearch(params);

    return {
      data: result.data.map((role) => this.mapToResponse(role)),
      meta: result.meta,
    };
  }

  async findById(id: number): Promise<RoleResponse> {
    const role = await roleRepository.findByIdWithRelations(id);
    if (!role) {
      throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
    }

    const rolePermissions = await rolePermissionRepository.findByRoleId(id);
    const response = this.mapToResponse(role);
    response.permissions = rolePermissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      resource: rp.permission.resource,
      action: rp.permission.action,
    }));

    return response;
  }

  async update(id: number, dto: UpdateRoleDto, operatorId?: number): Promise<RoleResponse> {
    const role = await roleRepository.findById(id);
    if (!role) {
      throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
    }

    if (dto.name && dto.name !== role.name) {
      const exists = await roleRepository.existsByNameExcludingId(dto.name, id);
      if (exists) {
        throw new ConflictError('Role name already exists', 'ROLE_NAME_EXISTS');
      }
    }

    if (dto.code && dto.code !== role.code) {
      const exists = await roleRepository.existsByCodeExcludingId(dto.code, id);
      if (exists) {
        throw new ConflictError('Role code already exists', 'ROLE_CODE_EXISTS');
      }
    }

    if (dto.permissionIds && dto.permissionIds.length > 0) {
      const permissions = await Promise.all(
        dto.permissionIds.map((pid) => permissionRepository.exists({ id: pid } as any))
      );
      if (permissions.some((exists) => !exists)) {
        throw new NotFoundError('One or more permissions not found', 'PERMISSION_NOT_FOUND');
      }
    }

    const updateData: any = {
      ...dto,
      updatedBy: operatorId,
    };
    delete updateData.permissionIds;

    await roleRepository.update(id, updateData);

    if (dto.permissionIds !== undefined) {
      await rolePermissionRepository.deleteByRoleId(id);
      if (dto.permissionIds.length > 0) {
        await rolePermissionRepository.assignPermissionsToRole(id, dto.permissionIds);
      }
    }

    const updatedRole = await roleRepository.findByIdWithRelations(id);
    const rolePermissions = await rolePermissionRepository.findByRoleId(id);
    const response = this.mapToResponse(updatedRole!);
    response.permissions = rolePermissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      resource: rp.permission.resource,
      action: rp.permission.action,
    }));

    logger.info('Role updated successfully', { roleId: id, operatorId });

    return response;
  }

  async delete(id: number, operatorId?: number): Promise<void> {
    const role = await roleRepository.findById(id);
    if (!role) {
      throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
    }

    if (role.code === 'super_admin') {
      throw new ConflictError('Cannot delete super admin role', 'CANNOT_DELETE_SUPER_ADMIN');
    }

    const userCount = await userRoleRepository.count({ where: { roleId: id } } as any);
    if (userCount > 0) {
      throw new ConflictError('Role is assigned to users, cannot delete', 'ROLE_IN_USE');
    }

    await rolePermissionRepository.deleteByRoleId(id);
    await userRoleRepository.deleteByRoleId(id);
    await roleRepository.delete(id);

    logger.info('Role deleted successfully', { roleId: id, operatorId });
  }

  async toggleActive(id: number, operatorId?: number): Promise<RoleResponse> {
    const role = await roleRepository.findById(id);
    if (!role) {
      throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
    }

    if (role.code === 'super_admin') {
      throw new ConflictError('Cannot deactivate super admin role', 'CANNOT_DEACTIVATE_SUPER_ADMIN');
    }

    await roleRepository.update(id, {
      isActive: !role.isActive,
      updatedBy: operatorId,
    });

    const updatedRole = await roleRepository.findById(id);
    logger.info('Role active status toggled', { roleId: id, isActive: !role.isActive, operatorId });

    return this.mapToResponse(updatedRole!);
  }

  async assignPermissions(roleId: number, permissionIds: number[], operatorId?: number): Promise<RoleResponse> {
    const role = await roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
    }

    const permissions = await Promise.all(
      permissionIds.map((id) => permissionRepository.exists({ id } as any))
    );
    if (permissions.some((exists) => !exists)) {
      throw new NotFoundError('One or more permissions not found', 'PERMISSION_NOT_FOUND');
    }

    await rolePermissionRepository.deleteByRoleId(roleId);
    if (permissionIds.length > 0) {
      await rolePermissionRepository.assignPermissionsToRole(roleId, permissionIds);
    }

    const updatedRole = await roleRepository.findByIdWithRelations(roleId);
    const rolePermissions = await rolePermissionRepository.findByRoleId(roleId);
    const response = this.mapToResponse(updatedRole!);
    response.permissions = rolePermissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      resource: rp.permission.resource,
      action: rp.permission.action,
    }));

    logger.info('Permissions assigned to role', { roleId, permissionIds, operatorId });

    return response;
  }

  async findAllActive(): Promise<RoleResponse[]> {
    const roles = await roleRepository.findActiveRoles();
    return roles.map((role) => this.mapToResponse(role));
  }

  private mapToResponse(role: Role): RoleResponse {
    return {
      id: role.id,
      name: role.name,
      code: role.code,
      description: role.description,
      sortOrder: role.sortOrder,
      isActive: role.isActive,
      permissions: role.permissions
        ? role.permissions.map((p) => ({
            id: p.id,
            name: p.name,
            resource: p.resource,
            action: p.action,
          }))
        : undefined,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}

export const roleService = new RoleService();

export default RoleService;
