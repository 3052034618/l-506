import { Request, Response } from 'express';
import * as Joi from 'joi';
import { auditProjectService, CreateAuditProjectDto, UpdateAuditProjectDto, AuditProjectFilters } from '../services/auditProject.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { QueryParams, UserRequest } from '../types';
import { logger } from '../utils/logger';

const validRiskLevels = ['low', 'medium', 'high', 'critical'];
const validStatuses = ['pending', 'in_progress', 'on_hold', 'completed', 'cancelled'];
const validProjectTypes = ['financial', 'operational', 'compliance', 'it', 'special'];

export const createAuditProjectSchema = Joi.object({
  planId: Joi.number().integer().positive().required().messages({
    'number.base': 'Plan ID must be a number',
    'number.integer': 'Plan ID must be an integer',
    'number.positive': 'Plan ID must be a positive number',
    'any.required': 'Plan ID is required',
  }),
  targetId: Joi.number().integer().positive().required().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be a positive number',
    'any.required': 'Target ID is required',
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
  projectType: Joi.string().valid(...validProjectTypes).required().messages({
    'any.only': `Project type must be one of: ${validProjectTypes.join(', ')}`,
    'any.required': 'Project type is required',
  }),
  riskLevel: Joi.string().valid(...validRiskLevels).required().messages({
    'any.only': `Risk level must be one of: ${validRiskLevels.join(', ')}`,
    'any.required': 'Risk level is required',
  }),
  riskScore: Joi.number().min(0).max(100).optional().messages({
    'number.base': 'Risk score must be a number',
    'number.min': 'Risk score must be at least 0',
    'number.max': 'Risk score cannot exceed 100',
  }),
  status: Joi.string().valid(...validStatuses).optional().messages({
    'any.only': `Status must be one of: ${validStatuses.join(', ')}`,
  }),
  startDate: Joi.date().iso().optional().messages({
    'date.format': 'Start date must be in ISO format (YYYY-MM-DD)',
  }),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).optional().messages({
    'date.format': 'End date must be in ISO format (YYYY-MM-DD)',
    'date.min': 'End date must be after start date',
  }),
});

export const updateAuditProjectSchema = Joi.object({
  planId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Plan ID must be a number',
    'number.integer': 'Plan ID must be an integer',
    'number.positive': 'Plan ID must be a positive number',
  }),
  targetId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be a positive number',
  }),
  title: Joi.string().min(2).max(200).optional().messages({
    'string.min': 'Title must be at least 2 characters',
    'string.max': 'Title cannot exceed 200 characters',
    'string.empty': 'Title cannot be empty',
  }),
  description: Joi.string().max(1000).optional().messages({
    'string.max': 'Description cannot exceed 1000 characters',
  }),
  projectType: Joi.string().valid(...validProjectTypes).optional().messages({
    'any.only': `Project type must be one of: ${validProjectTypes.join(', ')}`,
  }),
  riskLevel: Joi.string().valid(...validRiskLevels).optional().messages({
    'any.only': `Risk level must be one of: ${validRiskLevels.join(', ')}`,
  }),
  riskScore: Joi.number().min(0).max(100).optional().messages({
    'number.base': 'Risk score must be a number',
    'number.min': 'Risk score must be at least 0',
    'number.max': 'Risk score cannot exceed 100',
  }),
  status: Joi.string().valid(...validStatuses).optional().messages({
    'any.only': `Status must be one of: ${validStatuses.join(', ')}`,
  }),
  startDate: Joi.date().iso().optional().messages({
    'date.format': 'Start date must be in ISO format (YYYY-MM-DD)',
  }),
  endDate: Joi.date().iso().optional().messages({
    'date.format': 'End date must be in ISO format (YYYY-MM-DD)',
  }),
  actualStart: Joi.date().iso().optional().messages({
    'date.format': 'Actual start date must be in ISO format (YYYY-MM-DD)',
  }),
  actualEnd: Joi.date().iso().optional().messages({
    'date.format': 'Actual end date must be in ISO format (YYYY-MM-DD)',
  }),
});

export const updateStatusSchema = Joi.object({
  status: Joi.string().valid(...validStatuses).required().messages({
    'any.only': `Status must be one of: ${validStatuses.join(', ')}`,
    'any.required': 'Status is required',
  }),
});

export const updateRiskScoreSchema = Joi.object({
  riskScore: Joi.number().min(0).max(100).required().messages({
    'number.base': 'Risk score must be a number',
    'number.min': 'Risk score must be at least 0',
    'number.max': 'Risk score cannot exceed 100',
    'any.required': 'Risk score is required',
  }),
  riskLevel: Joi.string().valid(...validRiskLevels).required().messages({
    'any.only': `Risk level must be one of: ${validRiskLevels.join(', ')}`,
    'any.required': 'Risk level is required',
  }),
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateAuditProjectDto;
  const userId = (req as UserRequest).user?.userId as number;
  dto.createdBy = userId;

  const auditProject = await auditProjectService.create(dto);

  createdResponse(res, {
    id: auditProject.id,
    planId: auditProject.planId,
    targetId: auditProject.targetId,
    title: auditProject.title,
    description: auditProject.description,
    projectType: auditProject.projectType,
    riskLevel: auditProject.riskLevel,
    riskScore: auditProject.riskScore,
    status: auditProject.status,
    startDate: auditProject.startDate,
    endDate: auditProject.endDate,
    createdBy: auditProject.createdBy,
    createdAt: auditProject.createdAt,
  }, 'Audit project created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params: QueryParams = {
    page: req.query.page ? parseInt(req.query.page as string) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined,
    sortBy: req.query.sortBy as string,
    sortOrder: req.query.sortOrder as 'ASC' | 'DESC',
  };

  const filters: AuditProjectFilters = {
    planId: req.query.planId ? parseInt(req.query.planId as string) : undefined,
    targetId: req.query.targetId ? parseInt(req.query.targetId as string) : undefined,
    riskLevel: req.query.riskLevel as string,
    status: req.query.status as string,
    projectType: req.query.projectType as string,
    createdBy: req.query.createdBy ? parseInt(req.query.createdBy as string) : undefined,
    startDateFrom: req.query.startDateFrom as string,
    startDateTo: req.query.startDateTo as string,
    search: req.query.search as string,
  };

  const result = await auditProjectService.findAll(params, filters);

  successResponse(res, result, 'Audit projects retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const auditProject = await auditProjectService.findById(id);

  successResponse(res, auditProject, 'Audit project retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const dto = req.body as UpdateAuditProjectDto;

  const auditProject = await auditProjectService.update(id, dto);

  successResponse(res, auditProject, 'Audit project updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);

  await auditProjectService.delete(id);

  noContentResponse(res);
};

export const findByPlanId = async (req: Request, res: Response): Promise<void> => {
  const planId = parseInt(req.params.planId);
  const auditProjects = await auditProjectService.findByPlanId(planId);

  successResponse(res, auditProjects, 'Audit projects retrieved successfully');
};

export const findByTargetId = async (req: Request, res: Response): Promise<void> => {
  const targetId = parseInt(req.params.targetId);
  const auditProjects = await auditProjectService.findByTargetId(targetId);

  successResponse(res, auditProjects, 'Audit projects retrieved successfully');
};

export const findByRiskLevel = async (req: Request, res: Response): Promise<void> => {
  const riskLevel = req.params.riskLevel;
  const auditProjects = await auditProjectService.findByRiskLevel(riskLevel);

  successResponse(res, auditProjects, 'Audit projects retrieved successfully');
};

export const findByStatus = async (req: Request, res: Response): Promise<void> => {
  const status = req.params.status;
  const auditProjects = await auditProjectService.findByStatus(status);

  successResponse(res, auditProjects, 'Audit projects retrieved successfully');
};

export const updateStatus = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  const auditProject = await auditProjectService.updateStatus(id, status);

  successResponse(res, auditProject, 'Audit project status updated successfully');
};

export const updateRiskScore = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { riskScore, riskLevel } = req.body;

  const auditProject = await auditProjectService.updateRiskScore(id, riskScore, riskLevel);

  successResponse(res, auditProject, 'Audit project risk score updated successfully');
};

export const getProjectStats = async (req: Request, res: Response): Promise<void> => {
  const planId = parseInt(req.params.planId);
  const stats = await auditProjectService.getProjectStats(planId);

  successResponse(res, stats, 'Project statistics retrieved successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByPlanId,
  findByTargetId,
  findByRiskLevel,
  findByStatus,
  updateStatus,
  updateRiskScore,
  getProjectStats,
};
