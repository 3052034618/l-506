import { Request, Response } from 'express';
import * as Joi from 'joi';
import { riskScoreService, CreateRiskScoreDto, UpdateRiskScoreDto, RiskScoreQueryParams } from '../services/riskScore.service';
import { successResponse, createdResponse, noContentResponse, paginatedResponse } from '../utils/response';
import { UserRequest } from '../types';
import { logger } from '../utils/logger';

export const createRiskScoreSchema = Joi.object({
  targetId: Joi.number().integer().positive().required().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be positive',
    'any.required': 'Target ID is required',
  }),
  modelId: Joi.number().integer().positive().required().messages({
    'number.base': 'Model ID must be a number',
    'number.integer': 'Model ID must be an integer',
    'number.positive': 'Model ID must be positive',
    'any.required': 'Model ID is required',
  }),
  periodType: Joi.string().max(20).optional().messages({
    'string.max': 'Period type cannot exceed 20 characters',
  }),
  periodValue: Joi.string().max(20).required().messages({
    'string.max': 'Period value cannot exceed 20 characters',
    'string.empty': 'Period value is required',
  }),
  totalScore: Joi.number().min(0).max(100).required().messages({
    'number.base': 'Total score must be a number',
    'number.min': 'Total score must be at least 0',
    'number.max': 'Total score cannot exceed 100',
    'any.required': 'Total score is required',
  }),
  riskLevel: Joi.string().max(20).required().messages({
    'string.max': 'Risk level cannot exceed 20 characters',
    'string.empty': 'Risk level is required',
  }),
  detailScores: Joi.object().optional().messages({
    'object.base': 'Detail scores must be an object',
  }),
  calculatedAt: Joi.date().optional().messages({
    'date.base': 'Calculated at must be a valid date',
  }),
});

export const updateRiskScoreSchema = Joi.object({
  targetId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be positive',
  }),
  modelId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Model ID must be a number',
    'number.integer': 'Model ID must be an integer',
    'number.positive': 'Model ID must be positive',
  }),
  periodType: Joi.string().max(20).optional().messages({
    'string.max': 'Period type cannot exceed 20 characters',
  }),
  periodValue: Joi.string().max(20).optional().messages({
    'string.max': 'Period value cannot exceed 20 characters',
  }),
  totalScore: Joi.number().min(0).max(100).optional().messages({
    'number.base': 'Total score must be a number',
    'number.min': 'Total score must be at least 0',
    'number.max': 'Total score cannot exceed 100',
  }),
  riskLevel: Joi.string().max(20).optional().messages({
    'string.max': 'Risk level cannot exceed 20 characters',
  }),
  detailScores: Joi.object().optional().messages({
    'object.base': 'Detail scores must be an object',
  }),
  calculatedAt: Joi.date().optional().messages({
    'date.base': 'Calculated at must be a valid date',
  }),
});

export const bulkCreateRiskScoreSchema = Joi.array().items(
  Joi.object({
    targetId: Joi.number().integer().positive().required(),
    modelId: Joi.number().integer().positive().required(),
    periodType: Joi.string().max(20).optional(),
    periodValue: Joi.string().max(20).required(),
    totalScore: Joi.number().min(0).max(100).required(),
    riskLevel: Joi.string().max(20).required(),
    detailScores: Joi.object().optional(),
    calculatedAt: Joi.date().optional(),
  })
).min(1).required();

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateRiskScoreDto;
  const userId = (req as UserRequest).user?.userId as number;

  const riskScore = await riskScoreService.create(dto, userId);

  createdResponse(res, riskScore, 'Risk score created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = {
    ...req.query,
    page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : undefined,
    targetId: req.query.targetId ? parseInt(req.query.targetId as string, 10) : undefined,
    modelId: req.query.modelId ? parseInt(req.query.modelId as string, 10) : undefined,
    minScore: req.query.minScore ? parseFloat(req.query.minScore as string) : undefined,
    maxScore: req.query.maxScore ? parseFloat(req.query.maxScore as string) : undefined,
  } as RiskScoreQueryParams;

  const result = await riskScoreService.findAll(params);

  paginatedResponse(
    res,
    result.data,
    result.meta.page,
    result.meta.pageSize,
    result.meta.total,
    'Risk scores retrieved successfully'
  );
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);

  const riskScore = await riskScoreService.findById(id);

  successResponse(res, riskScore, 'Risk score retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateRiskScoreDto;
  const userId = (req as UserRequest).user?.userId as number;

  const riskScore = await riskScoreService.update(id, dto, userId);

  successResponse(res, riskScore, 'Risk score updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  await riskScoreService.delete(id, userId);

  noContentResponse(res);
};

export const findByTargetId = async (req: Request, res: Response): Promise<void> => {
  const targetId = parseInt(req.params.targetId, 10);

  const riskScores = await riskScoreService.findByTargetId(targetId);

  successResponse(res, riskScores, 'Risk scores retrieved successfully');
};

export const findByModelId = async (req: Request, res: Response): Promise<void> => {
  const modelId = parseInt(req.params.modelId, 10);

  const riskScores = await riskScoreService.findByModelId(modelId);

  successResponse(res, riskScores, 'Risk scores retrieved successfully');
};

export const findByRiskLevel = async (req: Request, res: Response): Promise<void> => {
  const riskLevel = req.params.riskLevel;

  const riskScores = await riskScoreService.findByRiskLevel(riskLevel);

  successResponse(res, riskScores, 'Risk scores retrieved successfully');
};

export const findByPeriod = async (req: Request, res: Response): Promise<void> => {
  const { periodType, periodValue } = req.params;

  const riskScores = await riskScoreService.findByPeriod(periodType, periodValue);

  successResponse(res, riskScores, 'Risk scores retrieved successfully');
};

export const findLatestByTargetId = async (req: Request, res: Response): Promise<void> => {
  const targetId = parseInt(req.params.targetId, 10);

  const riskScore = await riskScoreService.findLatestByTargetId(targetId);

  successResponse(res, riskScore, 'Latest risk score retrieved successfully');
};

export const getRiskLevelCount = async (req: Request, res: Response): Promise<void> => {
  const { periodType, periodValue } = req.query;

  const counts = await riskScoreService.getRiskLevelCount(
    periodType as string | undefined,
    periodValue as string | undefined
  );

  successResponse(res, counts, 'Risk level counts retrieved successfully');
};

export const getAverageScoreByPeriod = async (req: Request, res: Response): Promise<void> => {
  const { periodType, startDate, endDate } = req.params;

  const averages = await riskScoreService.getAverageScoreByPeriod(periodType, startDate, endDate);

  successResponse(res, averages, 'Average scores retrieved successfully');
};

export const bulkCreate = async (req: Request, res: Response): Promise<void> => {
  const dtos = req.body as CreateRiskScoreDto[];
  const userId = (req as UserRequest).user?.userId as number;

  const riskScores = await riskScoreService.bulkCreate(dtos, userId);

  createdResponse(res, riskScores, 'Risk scores created successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByTargetId,
  findByModelId,
  findByRiskLevel,
  findByPeriod,
  findLatestByTargetId,
  getRiskLevelCount,
  getAverageScoreByPeriod,
  bulkCreate,
};
