import { Request, Response } from 'express';
import * as Joi from 'joi';
import { riskModelService, CreateRiskModelDto, UpdateRiskModelDto, RiskModelQueryParams } from '../services/riskModel.service';
import { successResponse, createdResponse, noContentResponse, paginatedResponse } from '../utils/response';
import { UserRequest } from '../types';
import { logger } from '../utils/logger';

export const createRiskModelSchema = Joi.object({
  name: Joi.string().min(1).max(100).required().messages({
    'string.min': 'Name must be at least 1 character',
    'string.max': 'Name cannot exceed 100 characters',
    'string.empty': 'Name is required',
  }),
  code: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Code must be at least 1 character',
    'string.max': 'Code cannot exceed 50 characters',
    'string.empty': 'Code is required',
  }),
  description: Joi.string().optional().messages({
    'string.empty': 'Description cannot be empty',
  }),
  weightConfig: Joi.object().required().messages({
    'object.base': 'Weight config must be an object',
    'any.required': 'Weight config is required',
  }),
  scoringRules: Joi.object().required().messages({
    'object.base': 'Scoring rules must be an object',
    'any.required': 'Scoring rules are required',
  }),
  riskThresholds: Joi.object().required().messages({
    'object.base': 'Risk thresholds must be an object',
    'any.required': 'Risk thresholds are required',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const updateRiskModelSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional().messages({
    'string.min': 'Name must be at least 1 character',
    'string.max': 'Name cannot exceed 100 characters',
  }),
  code: Joi.string().min(1).max(50).optional().messages({
    'string.min': 'Code must be at least 1 character',
    'string.max': 'Code cannot exceed 50 characters',
  }),
  description: Joi.string().optional().messages({
    'string.empty': 'Description cannot be empty',
  }),
  weightConfig: Joi.object().optional().messages({
    'object.base': 'Weight config must be an object',
  }),
  scoringRules: Joi.object().optional().messages({
    'object.base': 'Scoring rules must be an object',
  }),
  riskThresholds: Joi.object().optional().messages({
    'object.base': 'Risk thresholds must be an object',
  }),
  isActive: Joi.boolean().optional().messages({
    'boolean.base': 'isActive must be a boolean',
  }),
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateRiskModelDto;
  const userId = (req as UserRequest).user?.userId as number;

  const riskModel = await riskModelService.create(dto, userId);

  createdResponse(res, riskModel, 'Risk model created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = {
    ...req.query,
    page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : undefined,
    isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
    createdBy: req.query.createdBy ? parseInt(req.query.createdBy as string, 10) : undefined,
  } as RiskModelQueryParams;

  const result = await riskModelService.findAll(params);

  paginatedResponse(
    res,
    result.data,
    result.meta.page,
    result.meta.pageSize,
    result.meta.total,
    'Risk models retrieved successfully'
  );
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);

  const riskModel = await riskModelService.findById(id);

  successResponse(res, riskModel, 'Risk model retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateRiskModelDto;
  const userId = (req as UserRequest).user?.userId as number;

  const riskModel = await riskModelService.update(id, dto, userId);

  successResponse(res, riskModel, 'Risk model updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  await riskModelService.delete(id, userId);

  noContentResponse(res);
};

export const findActive = async (req: Request, res: Response): Promise<void> => {
  const riskModels = await riskModelService.findActiveModels();

  successResponse(res, riskModels, 'Active risk models retrieved successfully');
};

export const findByCreatedBy = async (req: Request, res: Response): Promise<void> => {
  const createdBy = parseInt(req.params.createdBy, 10);

  const riskModels = await riskModelService.findByCreatedBy(createdBy);

  successResponse(res, riskModels, 'Risk models retrieved successfully');
};

export const findByCode = async (req: Request, res: Response): Promise<void> => {
  const code = req.params.code;

  const riskModel = await riskModelService.findByCode(code);

  successResponse(res, riskModel, 'Risk model retrieved successfully');
};

export const findLatestByCode = async (req: Request, res: Response): Promise<void> => {
  const code = req.params.code;

  const riskModel = await riskModelService.findLatestByCode(code);

  successResponse(res, riskModel, 'Latest risk model retrieved successfully');
};

export const toggleActive = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  const riskModel = await riskModelService.toggleActive(id, userId);

  successResponse(res, riskModel, 'Risk model status updated successfully');
};

export const createNewVersion = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  const newVersion = await riskModelService.createNewVersion(id, userId);

  createdResponse(res, newVersion, 'New version created successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findActive,
  findByCreatedBy,
  findByCode,
  findLatestByCode,
  toggleActive,
  createNewVersion,
};
