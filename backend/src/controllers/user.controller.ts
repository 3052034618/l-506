import { Request, Response } from 'express';
import * as Joi from 'joi';
import { userService, CreateUserDto, UpdateUserDto } from '../services/user.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { UserRequest } from '../types';
import { QueryParams } from '../types';
import { idSchema } from '../utils/validation';

export const createUserSchema = Joi.object({
  username: Joi.string().min(3).max(50).alphanum().required().messages({
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username cannot exceed 50 characters',
    'string.alphanum': 'Username can only contain letters and numbers',
    'string.empty': 'Username is required',
  }),
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Invalid email format',
    'string.empty': 'Email is required',
  }),
  password: Joi.string().min(8).max(128).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'string.empty': 'Password is required',
  }),
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).optional().messages({
    'string.pattern.base': 'Invalid phone number format',
  }),
  nickname: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Nickname must be at least 2 characters',
    'string.max': 'Nickname cannot exceed 50 characters',
  }),
  roleId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Role ID must be a number',
    'number.integer': 'Role ID must be an integer',
    'number.positive': 'Role ID must be a positive number',
  }),
  roleIds: Joi.array().items(Joi.number().integer().positive()).optional().messages({
    'array.base': 'Role IDs must be an array',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const updateUserSchema = Joi.object({
  username: Joi.string().min(3).max(50).alphanum().optional().messages({
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username cannot exceed 50 characters',
    'string.alphanum': 'Username can only contain letters and numbers',
  }),
  email: Joi.string().email({ tlds: { allow: false } }).optional().messages({
    'string.email': 'Invalid email format',
  }),
  password: Joi.string().min(8).max(128).optional().messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
  }),
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).optional().messages({
    'string.pattern.base': 'Invalid phone number format',
  }),
  nickname: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Nickname must be at least 2 characters',
    'string.max': 'Nickname cannot exceed 50 characters',
  }),
  avatar: Joi.string().uri().optional().messages({
    'string.uri': 'Avatar must be a valid URL',
  }),
  roleId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Role ID must be a number',
    'number.integer': 'Role ID must be an integer',
    'number.positive': 'Role ID must be a positive number',
  }),
  roleIds: Joi.array().items(Joi.number().integer().positive()).optional().messages({
    'array.base': 'Role IDs must be an array',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const assignRolesSchema = Joi.object({
  roleIds: Joi.array().items(Joi.number().integer().positive()).required().messages({
    'array.base': 'Role IDs must be an array',
    'any.required': 'Role IDs are required',
  }),
});

export const userIdSchema = Joi.object({
  id: idSchema,
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateUserDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const user = await userService.create(dto, operatorId);
  
  createdResponse(res, user, 'User created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = req.query as QueryParams;
  
  const result = await userService.findAll(params);
  
  successResponse(res, result, 'Users retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  
  const user = await userService.findById(id);
  
  successResponse(res, user, 'User retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateUserDto;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const user = await userService.update(id, dto, operatorId);
  
  successResponse(res, user, 'User updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  await userService.delete(id, operatorId);
  
  noContentResponse(res);
};

export const toggleActive = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const user = await userService.toggleActive(id, operatorId);
  
  successResponse(res, user, 'User status updated successfully');
};

export const assignRoles = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { roleIds } = req.body;
  const operatorId = (req as unknown as UserRequest).user?.userId as number;
  
  const user = await userService.assignRoles(id, roleIds, operatorId);
  
  successResponse(res, user, 'Roles assigned successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  toggleActive,
  assignRoles,
};
