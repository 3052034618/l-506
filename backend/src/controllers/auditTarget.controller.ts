import { Request, Response } from 'express';
import * as Joi from 'joi';
import { auditTargetService, CreateAuditTargetDto, UpdateAuditTargetDto, AuditTargetQueryParams } from '../services/auditTarget.service';
import { successResponse, createdResponse, noContentResponse, paginatedResponse } from '../utils/response';
import { UserRequest } from '../types';
import { logger } from '../utils/logger';

export const createAuditTargetSchema = Joi.object({
  name: Joi.string().min(1).max(200).required().messages({
    'string.min': 'Name must be at least 1 character',
    'string.max': 'Name cannot exceed 200 characters',
    'string.empty': 'Name is required',
  }),
  code: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Code must be at least 1 character',
    'string.max': 'Code cannot exceed 50 characters',
    'string.empty': 'Code is required',
  }),
  type: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Type must be at least 1 character',
    'string.max': 'Type cannot exceed 50 characters',
    'string.empty': 'Type is required',
  }),
  department: Joi.string().max(100).optional().messages({
    'string.max': 'Department cannot exceed 100 characters',
  }),
  manager: Joi.string().max(50).optional().messages({
    'string.max': 'Manager cannot exceed 50 characters',
  }),
  managerContact: Joi.string().max(100).optional().messages({
    'string.max': 'Manager contact cannot exceed 100 characters',
  }),
  description: Joi.string().optional().messages({
    'string.empty': 'Description cannot be empty',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const updateAuditTargetSchema = Joi.object({
  name: Joi.string().min(1).max(200).optional().messages({
    'string.min': 'Name must be at least 1 character',
    'string.max': 'Name cannot exceed 200 characters',
  }),
  code: Joi.string().min(1).max(50).optional().messages({
    'string.min': 'Code must be at least 1 character',
    'string.max': 'Code cannot exceed 50 characters',
  }),
  type: Joi.string().min(1).max(50).optional().messages({
    'string.min': 'Type must be at least 1 character',
    'string.max': 'Type cannot exceed 50 characters',
  }),
  department: Joi.string().max(100).optional().messages({
    'string.max': 'Department cannot exceed 100 characters',
  }),
  manager: Joi.string().max(50).optional().messages({
    'string.max': 'Manager cannot exceed 50 characters',
  }),
  managerContact: Joi.string().max(100).optional().messages({
    'string.max': 'Manager contact cannot exceed 100 characters',
  }),
  description: Joi.string().optional().messages({
    'string.empty': 'Description cannot be empty',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateAuditTargetDto;
  const userId = (req as UserRequest).user?.userId as number;

  const auditTarget = await auditTargetService.create(dto, userId);

  createdResponse(res, auditTarget, 'Audit target created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = {
    ...req.query,
    page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : undefined,
  } as AuditTargetQueryParams;

  const result = await auditTargetService.findAll(params);

  paginatedResponse(
    res,
    result.data,
    result.meta.page,
    result.meta.pageSize,
    result.meta.total,
    'Audit targets retrieved successfully'
  );
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);

  const auditTarget = await auditTargetService.findById(id);

  successResponse(res, auditTarget, 'Audit target retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateAuditTargetDto;
  const userId = (req as UserRequest).user?.userId as number;

  const auditTarget = await auditTargetService.update(id, dto, userId);

  successResponse(res, auditTarget, 'Audit target updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  await auditTargetService.delete(id, userId);

  noContentResponse(res);
};

export const findByType = async (req: Request, res: Response): Promise<void> => {
  const type = req.params.type;

  const auditTargets = await auditTargetService.findByType(type);

  successResponse(res, auditTargets, 'Audit targets retrieved successfully');
};

export const findByDepartment = async (req: Request, res: Response): Promise<void> => {
  const department = req.params.department;

  const auditTargets = await auditTargetService.findByDepartment(department);

  successResponse(res, auditTargets, 'Audit targets retrieved successfully');
};

export const findActive = async (req: Request, res: Response): Promise<void> => {
  const auditTargets = await auditTargetService.findActiveTargets();

  successResponse(res, auditTargets, 'Active audit targets retrieved successfully');
};

export const findByCode = async (req: Request, res: Response): Promise<void> => {
  const code = req.params.code;

  const auditTarget = await auditTargetService.findByCode(code);

  successResponse(res, auditTarget, 'Audit target retrieved successfully');
};

export const toggleActive = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  const auditTarget = await auditTargetService.toggleActive(id, userId);

  successResponse(res, auditTarget, 'Audit target status updated successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByType,
  findByDepartment,
  findActive,
  findByCode,
  toggleActive,
};
