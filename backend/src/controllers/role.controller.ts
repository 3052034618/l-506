import { Request, Response } from 'express';
import * as Joi from 'joi';
import { roleService, CreateRoleDto, UpdateRoleDto } from '../services/role.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { UserRequest } from '../types';
import { QueryParams } from '../types';
import { idSchema } from '../utils/validation';

export const createRoleSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Role name must be at least 2 characters',
    'string.max': 'Role name cannot exceed 50 characters',
    'string.empty': 'Role name is required',
  }),
  code: Joi.string().min(2).max(50).regex(/^[a-z_]+$/).required().messages({
    'string.min': 'Role code must be at least 2 characters',
    'string.max': 'Role code cannot exceed 50 characters',
    'string.pattern.base': 'Role code can only contain lowercase letters and underscores',
    'string.empty': 'Role code is required',
  }),
  description: Joi.string().max(255).optional().messages({
    'string.max': 'Description cannot exceed 255 characters',
  }),
  sortOrder: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Sort order must be a number',
    'number.integer': 'Sort order must be an integer',
    'number.min': 'Sort order cannot be negative',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
  permissionIds: Joi.array().items(Joi.number().integer().positive()).optional().messages({
    'array.base': 'Permission IDs must be an array',
  }),
});

export const updateRoleSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Role name must be at least 2 characters',
    'string.max': 'Role name cannot exceed 50 characters',
  }),
  code: Joi.string().min(2).max(50).regex(/^[a-z_]+$/).optional().messages({
    'string.min': 'Role code must be at least 2 characters',
    'string.max': 'Role code cannot exceed 50 characters',
    'string.pattern.base': 'Role code can only contain lowercase letters and underscores',
  }),
  description: Joi.string().max(255).optional().messages({
    'string.max': 'Description cannot exceed 255 characters',
  }),
  sortOrder: Joi.number().integer().min(0).optional().messages({
    'number.base': 'Sort order must be a number',
    'number.integer': 'Sort order must be an integer',
    'number.min': 'Sort order cannot be negative',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
  permissionIds: Joi.array().items(Joi.number().integer().positive()).optional().messages({
    'array.base': 'Permission IDs must be an array',
  }),
});

export const assignPermissionsSchema = Joi.object({
  permissionIds: Joi.array().items(Joi.number().integer().positive()).required().messages({
    'array.base': 'Permission IDs must be an array',
    'any.required': 'Permission IDs are required',
  }),
});

export const roleIdSchema = Joi.object({
  id: idSchema,
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateRoleDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const role = await roleService.create(dto, operatorId);
  
  createdResponse(res, role, 'Role created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = req.query as QueryParams;
  
  const result = await roleService.findAll(params);
  
  successResponse(res, result, 'Roles retrieved successfully');
};

export const findAllActive = async (req: Request, res: Response): Promise<void> => {
  const roles = await roleService.findAllActive();
  
  successResponse(res, roles, 'Active roles retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  
  const role = await roleService.findById(id);
  
  successResponse(res, role, 'Role retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateRoleDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const role = await roleService.update(id, dto, operatorId);
  
  successResponse(res, role, 'Role updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  await roleService.delete(id, operatorId);
  
  noContentResponse(res);
};

export const toggleActive = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const role = await roleService.toggleActive(id, operatorId);
  
  successResponse(res, role, 'Role status updated successfully');
};

export const assignPermissions = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { permissionIds } = req.body;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const role = await roleService.assignPermissions(id, permissionIds, operatorId);
  
  successResponse(res, role, 'Permissions assigned successfully');
};

export default {
  create,
  findAll,
  findAllActive,
  findById,
  update,
  remove,
  toggleActive,
  assignPermissions,
};
