import { Request, Response } from 'express';
import * as Joi from 'joi';
import { permissionService, CreatePermissionDto, UpdatePermissionDto } from '../services/permission.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { UserRequest } from '../types';
import { QueryParams } from '../types';
import { idSchema } from '../utils/validation';

export const createPermissionSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Permission name must be at least 2 characters',
    'string.max': 'Permission name cannot exceed 100 characters',
    'string.empty': 'Permission name is required',
  }),
  resource: Joi.string().min(2).max(50).regex(/^[a-z_]+$/).required().messages({
    'string.min': 'Resource must be at least 2 characters',
    'string.max': 'Resource cannot exceed 50 characters',
    'string.pattern.base': 'Resource can only contain lowercase letters and underscores',
    'string.empty': 'Resource is required',
  }),
  action: Joi.string().min(2).max(20).regex(/^[a-z_]+$/).required().messages({
    'string.min': 'Action must be at least 2 characters',
    'string.max': 'Action cannot exceed 20 characters',
    'string.pattern.base': 'Action can only contain lowercase letters and underscores',
    'string.empty': 'Action is required',
  }),
  description: Joi.string().max(255).optional().messages({
    'string.max': 'Description cannot exceed 255 characters',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const updatePermissionSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional().messages({
    'string.min': 'Permission name must be at least 2 characters',
    'string.max': 'Permission name cannot exceed 100 characters',
  }),
  resource: Joi.string().min(2).max(50).regex(/^[a-z_]+$/).optional().messages({
    'string.min': 'Resource must be at least 2 characters',
    'string.max': 'Resource cannot exceed 50 characters',
    'string.pattern.base': 'Resource can only contain lowercase letters and underscores',
  }),
  action: Joi.string().min(2).max(20).regex(/^[a-z_]+$/).optional().messages({
    'string.min': 'Action must be at least 2 characters',
    'string.max': 'Action cannot exceed 20 characters',
    'string.pattern.base': 'Action can only contain lowercase letters and underscores',
  }),
  description: Joi.string().max(255).optional().messages({
    'string.max': 'Description cannot exceed 255 characters',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const permissionIdSchema = Joi.object({
  id: idSchema,
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreatePermissionDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const permission = await permissionService.create(dto, operatorId);
  
  createdResponse(res, permission, 'Permission created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = req.query as QueryParams;
  
  const result = await permissionService.findAll(params);
  
  successResponse(res, result, 'Permissions retrieved successfully');
};

export const findAllActive = async (req: Request, res: Response): Promise<void> => {
  const permissions = await permissionService.findAllActive();
  
  successResponse(res, permissions, 'Active permissions retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  
  const permission = await permissionService.findById(id);
  
  successResponse(res, permission, 'Permission retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdatePermissionDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const permission = await permissionService.update(id, dto, operatorId);
  
  successResponse(res, permission, 'Permission updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  await permissionService.delete(id, operatorId);
  
  noContentResponse(res);
};

export const toggleActive = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const permission = await permissionService.toggleActive(id, operatorId);
  
  successResponse(res, permission, 'Permission status updated successfully');
};

export const findByResource = async (req: Request, res: Response): Promise<void> => {
  const { resource } = req.params;
  
  const permissions = await permissionService.findByResource(resource);
  
  successResponse(res, permissions, 'Permissions retrieved successfully');
};

export const findByRoleId = async (req: Request, res: Response): Promise<void> => {
  const roleId = parseInt(req.params.roleId, 10);
  
  const permissions = await permissionService.findByRoleId(roleId);
  
  successResponse(res, permissions, 'Permissions retrieved successfully');
};

export const groupByResource = async (req: Request, res: Response): Promise<void> => {
  const grouped = await permissionService.groupByResource();
  
  successResponse(res, grouped, 'Permissions grouped successfully');
};

export default {
  create,
  findAll,
  findAllActive,
  findById,
  update,
  remove,
  toggleActive,
  findByResource,
  findByRoleId,
  groupByResource,
};
