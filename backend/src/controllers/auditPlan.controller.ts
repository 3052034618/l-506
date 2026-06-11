import { Request, Response } from 'express';
import * as Joi from 'joi';
import { auditPlanService, CreateAuditPlanDto, UpdateAuditPlanDto, AuditPlanFilters } from '../services/auditPlan.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { AuditPlanStatus } from '../models/AuditPlan';
import { QueryParams, UserRequest } from '../types';
import { logger } from '../utils/logger';

export const createAuditPlanSchema = Joi.object({
  planYear: Joi.number().integer().min(2000).max(2100).required().messages({
    'number.base': 'Plan year must be a number',
    'number.integer': 'Plan year must be an integer',
    'number.min': 'Plan year must be at least 2000',
    'number.max': 'Plan year cannot exceed 2100',
    'any.required': 'Plan year is required',
  }),
  title: Joi.string().min(2).max(200).required().messages({
    'string.min': 'Title must be at least 2 characters',
    'string.max': 'Title cannot exceed 200 characters',
    'string.empty': 'Title is required',
    'any.required': 'Title is required',
  }),
  description: Joi.string().max(1000).optional().messages({
    'string.max': 'Description cannot exceed 1000 characters',
  }),
  status: Joi.string().valid(...Object.values(AuditPlanStatus)).optional().messages({
    'any.only': `Status must be one of: ${Object.values(AuditPlanStatus).join(', ')}`,
  }),
});

export const updateAuditPlanSchema = Joi.object({
  planYear: Joi.number().integer().min(2000).max(2100).optional().messages({
    'number.base': 'Plan year must be a number',
    'number.integer': 'Plan year must be an integer',
    'number.min': 'Plan year must be at least 2000',
    'number.max': 'Plan year cannot exceed 2100',
  }),
  title: Joi.string().min(2).max(200).optional().messages({
    'string.min': 'Title must be at least 2 characters',
    'string.max': 'Title cannot exceed 200 characters',
    'string.empty': 'Title cannot be empty',
  }),
  description: Joi.string().max(1000).optional().messages({
    'string.max': 'Description cannot exceed 1000 characters',
  }),
  status: Joi.string().valid(...Object.values(AuditPlanStatus)).optional().messages({
    'any.only': `Status must be one of: ${Object.values(AuditPlanStatus).join(', ')}`,
  }),
});

export const approveAuditPlanSchema = Joi.object({
  approvedBy: Joi.number().integer().positive().required().messages({
    'number.base': 'Approved by must be a number',
    'number.integer': 'Approved by must be an integer',
    'number.positive': 'Approved by must be a positive number',
    'any.required': 'Approved by is required',
  }),
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateAuditPlanDto;
  const userId = (req as UserRequest).user?.userId as number;
  dto.createdBy = userId;

  const auditPlan = await auditPlanService.create(dto);

  createdResponse(res, {
    id: auditPlan.id,
    planYear: auditPlan.planYear,
    title: auditPlan.title,
    description: auditPlan.description,
    status: auditPlan.status,
    totalProjects: auditPlan.totalProjects,
    createdBy: auditPlan.createdBy,
    createdAt: auditPlan.createdAt,
  }, 'Audit plan created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params: QueryParams = {
    page: req.query.page ? parseInt(req.query.page as string) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined,
    sortBy: req.query.sortBy as string,
    sortOrder: req.query.sortOrder as 'ASC' | 'DESC',
  };

  const filters: AuditPlanFilters = {
    planYear: req.query.planYear ? parseInt(req.query.planYear as string) : undefined,
    status: req.query.status as AuditPlanStatus,
    createdBy: req.query.createdBy ? parseInt(req.query.createdBy as string) : undefined,
    search: req.query.search as string,
  };

  const result = await auditPlanService.findAll(params, filters);

  successResponse(res, result, 'Audit plans retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const auditPlan = await auditPlanService.findById(id);

  successResponse(res, auditPlan, 'Audit plan retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const dto = req.body as UpdateAuditPlanDto;

  const auditPlan = await auditPlanService.update(id, dto);

  successResponse(res, auditPlan, 'Audit plan updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);

  await auditPlanService.delete(id);

  noContentResponse(res);
};

export const findByYear = async (req: Request, res: Response): Promise<void> => {
  const planYear = parseInt(req.params.year);
  const auditPlans = await auditPlanService.findByYear(planYear);

  successResponse(res, auditPlans, 'Audit plans retrieved successfully');
};

export const findByStatus = async (req: Request, res: Response): Promise<void> => {
  const status = req.params.status as AuditPlanStatus;
  const auditPlans = await auditPlanService.findByStatus(status);

  successResponse(res, auditPlans, 'Audit plans retrieved successfully');
};

export const approve = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { approvedBy } = req.body;

  const auditPlan = await auditPlanService.approve(id, approvedBy);

  successResponse(res, auditPlan, 'Audit plan approved successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByYear,
  findByStatus,
  approve,
};
