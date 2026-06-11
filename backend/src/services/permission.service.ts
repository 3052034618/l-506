import { permissionRepository } from '../repositories/PermissionRepository';
import { rolePermissionRepository } from '../repositories/RolePermissionRepository';
import { Permission } from '../models/Permission';
import { QueryParams, PaginatedResult } from '../types';
import { ConflictError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';

export interface CreatePermissionDto {
  name: string;
  resource: string;
  action: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdatePermissionDto {
  name?: string;
  resource?: string;
  action?: string;
  description?: string;
  isActive?: boolean;
}

export interface PermissionResponse {
  id: number;
  name: string;
  resource: string;
  action: string;
  description: string | null;
  isActive: boolean;
  code: string;
  createdAt: Date;
  updatedAt: Date;
}

class PermissionService {
  async create(dto: CreatePermissionDto, operatorId?: number): Promise<PermissionResponse> {
    const [nameExists, codeExists] = await Promise.all([
      permissionRepository.existsByName(dto.name),
      permissionRepository.existsByResourceAndAction(dto.resource, dto.action),
    ]);

    if (nameExists) {
      throw new ConflictError('Permission name already exists', 'PERMISSION_NAME_EXISTS');
    }

    if (codeExists) {
      throw new ConflictError(
        `Permission ${dto.resource}:${dto.action} already exists`,
        'PERMISSION_CODE_EXISTS'
      );
    }

    const permission = await permissionRepository.create({
      name: dto.name,
      resource: dto.resource,
      action: dto.action,
      description: dto.description,
      isActive: dto.isActive !== undefined ? dto.isActive : true,
      createdBy: operatorId,
      updatedBy: operatorId,
    });

    logger.info('Permission created successfully', {
      permissionId: permission.id,
      permissionName: permission.name,
      operatorId,
    });

    return this.mapToResponse(permission);
  }

  async findAll(params: QueryParams): Promise<PaginatedResult<PermissionResponse>> {
    const result = await permissionRepository.paginateWithSearch(params);

    return {
      data: result.data.map((permission) => this.mapToResponse(permission)),
      meta: result.meta,
    };
  }

  async findById(id: number): Promise<PermissionResponse> {
    const permission = await permissionRepository.findByIdWithRelations(id);
    if (!permission) {
      throw new NotFoundError('Permission not found', 'PERMISSION_NOT_FOUND');
    }

    return this.mapToResponse(permission);
  }

  async update(
    id: number,
    dto: UpdatePermissionDto,
    operatorId?: number
  ): Promise<PermissionResponse> {
    const permission = await permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundError('Permission not found', 'PERMISSION_NOT_FOUND');
    }

    if (dto.name && dto.name !== permission.name) {
      const exists = await permissionRepository.existsByNameExcludingId(dto.name, id);
      if (exists) {
        throw new ConflictError('Permission name already exists', 'PERMISSION_NAME_EXISTS');
      }
    }

    const resource = dto.resource || permission.resource;
    const action = dto.action || permission.action;
    if (dto.resource || dto.action) {
      const exists = await permissionRepository.existsByResourceAndActionExcludingId(
        resource,
        action,
        id
      );
      if (exists) {
        throw new ConflictError(
          `Permission ${resource}:${action} already exists`,
          'PERMISSION_CODE_EXISTS'
        );
      }
    }

    await permissionRepository.update(id, {
      ...dto,
      updatedBy: operatorId,
    });

    const updatedPermission = await permissionRepository.findById(id);
    logger.info('Permission updated successfully', { permissionId: id, operatorId });

    return this.mapToResponse(updatedPermission!);
  }

  async delete(id: number, operatorId?: number): Promise<void> {
    const permission = await permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundError('Permission not found', 'PERMISSION_NOT_FOUND');
    }

    const roleCount = await rolePermissionRepository.count({ where: { permId: id } } as any);
    if (roleCount > 0) {
      throw new ConflictError(
        'Permission is assigned to roles, cannot delete',
        'PERMISSION_IN_USE'
      );
    }

    await rolePermissionRepository.deleteByPermId(id);
    await permissionRepository.delete(id);

    logger.info('Permission deleted successfully', { permissionId: id, operatorId });
  }

  async toggleActive(id: number, operatorId?: number): Promise<PermissionResponse> {
    const permission = await permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundError('Permission not found', 'PERMISSION_NOT_FOUND');
    }

    await permissionRepository.update(id, {
      isActive: !permission.isActive,
      updatedBy: operatorId,
    });

    const updatedPermission = await permissionRepository.findById(id);
    logger.info('Permission active status toggled', {
      permissionId: id,
      isActive: !permission.isActive,
      operatorId,
    });

    return this.mapToResponse(updatedPermission!);
  }

  async findAllActive(): Promise<PermissionResponse[]> {
    const permissions = await permissionRepository.findActivePermissions();
    return permissions.map((permission) => this.mapToResponse(permission));
  }

  async findByResource(resource: string): Promise<PermissionResponse[]> {
    const permissions = await permissionRepository.findByResource(resource);
    return permissions.map((permission) => this.mapToResponse(permission));
  }

  async findByRoleId(roleId: number): Promise<PermissionResponse[]> {
    const permissions = await permissionRepository.findByRoleId(roleId);
    return permissions.map((permission) => this.mapToResponse(permission));
  }

  async groupByResource(): Promise<Record<string, PermissionResponse[]>> {
    const permissions = await permissionRepository.findActivePermissions();
    const grouped: Record<string, PermissionResponse[]> = {};

    for (const permission of permissions) {
      if (!grouped[permission.resource]) {
        grouped[permission.resource] = [];
      }
      grouped[permission.resource].push(this.mapToResponse(permission));
    }

    return grouped;
  }

  private mapToResponse(permission: Permission): PermissionResponse {
    return {
      id: permission.id,
      name: permission.name,
      resource: permission.resource,
      action: permission.action,
      description: permission.description,
      isActive: permission.isActive,
      code: `${permission.resource}:${permission.action}`,
      createdAt: permission.createdAt,
      updatedAt: permission.updatedAt,
    };
  }
}

export const permissionService = new PermissionService();

export default PermissionService;
