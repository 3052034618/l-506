import { Request, Response } from 'express';
import * as Joi from 'joi';
import { businessDataService, CreateBusinessDataDto, UpdateBusinessDataDto, BusinessDataQueryParams } from '../services/businessData.service';
import { successResponse, createdResponse, noContentResponse, paginatedResponse } from '../utils/response';
import { UserRequest } from '../types';
import { logger } from '../utils/logger';

export const createBusinessDataSchema = Joi.object({
  targetId: Joi.number().integer().positive().required().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be positive',
    'any.required': 'Target ID is required',
  }),
  dataSource: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Data source must be at least 1 character',
    'string.max': 'Data source cannot exceed 50 characters',
    'string.empty': 'Data source is required',
  }),
  dataType: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Data type must be at least 1 character',
    'string.max': 'Data type cannot exceed 50 characters',
    'string.empty': 'Data type is required',
  }),
  dataPeriod: Joi.string().min(1).max(20).required().messages({
    'string.min': 'Data period must be at least 1 character',
    'string.max': 'Data period cannot exceed 20 characters',
    'string.empty': 'Data period is required',
  }),
  dataContent: Joi.object().required().messages({
    'object.base': 'Data content must be an object',
    'any.required': 'Data content is required',
  }),
  externalId: Joi.string().max(100).optional().messages({
    'string.max': 'External ID cannot exceed 100 characters',
  }),
  collectedAt: Joi.date().optional().messages({
    'date.base': 'Collected at must be a valid date',
  }),
});

export const updateBusinessDataSchema = Joi.object({
  targetId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Target ID must be a number',
    'number.integer': 'Target ID must be an integer',
    'number.positive': 'Target ID must be positive',
  }),
  dataSource: Joi.string().min(1).max(50).optional().messages({
    'string.min': 'Data source must be at least 1 character',
    'string.max': 'Data source cannot exceed 50 characters',
  }),
  dataType: Joi.string().min(1).max(50).optional().messages({
    'string.min': 'Data type must be at least 1 character',
    'string.max': 'Data type cannot exceed 50 characters',
  }),
  dataPeriod: Joi.string().min(1).max(20).optional().messages({
    'string.min': 'Data period must be at least 1 character',
    'string.max': 'Data period cannot exceed 20 characters',
  }),
  dataContent: Joi.object().optional().messages({
    'object.base': 'Data content must be an object',
  }),
  externalId: Joi.string().max(100).optional().messages({
    'string.max': 'External ID cannot exceed 100 characters',
  }),
  collectedAt: Joi.date().optional().messages({
    'date.base': 'Collected at must be a valid date',
  }),
});

export const bulkCreateBusinessDataSchema = Joi.array().items(
  Joi.object({
    targetId: Joi.number().integer().positive().required(),
    dataSource: Joi.string().min(1).max(50).required(),
    dataType: Joi.string().min(1).max(50).required(),
    dataPeriod: Joi.string().min(1).max(20).required(),
    dataContent: Joi.object().required(),
    externalId: Joi.string().max(100).optional(),
    collectedAt: Joi.date().optional(),
  })
).min(1).required();

export const bulkUpsertBusinessDataSchema = Joi.array().items(
  Joi.object({
    targetId: Joi.number().integer().positive().required(),
    dataSource: Joi.string().min(1).max(50).required(),
    dataType: Joi.string().min(1).max(50).required(),
    dataPeriod: Joi.string().min(1).max(20).required(),
    dataContent: Joi.object().required(),
    externalId: Joi.string().max(100).optional(),
    collectedAt: Joi.date().optional(),
  })
).min(1).required();

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateBusinessDataDto;
  const userId = (req as UserRequest).user?.userId as number;

  const businessData = await businessDataService.create(dto, userId);

  createdResponse(res, businessData, 'Business data created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params = {
    ...req.query,
    page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : undefined,
    targetId: req.query.targetId ? parseInt(req.query.targetId as string, 10) : undefined,
  } as BusinessDataQueryParams;

  const result = await businessDataService.findAll(params);

  paginatedResponse(
    res,
    result.data,
    result.meta.page,
    result.meta.pageSize,
    result.meta.total,
    'Business data retrieved successfully'
  );
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);

  const businessData = await businessDataService.findById(id);

  successResponse(res, businessData, 'Business data retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const dto = req.body as UpdateBusinessDataDto;
  const userId = (req as UserRequest).user?.userId as number;

  const businessData = await businessDataService.update(id, dto, userId);

  successResponse(res, businessData, 'Business data updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const userId = (req as UserRequest).user?.userId as number;

  await businessDataService.delete(id, userId);

  noContentResponse(res);
};

export const findByTargetId = async (req: Request, res: Response): Promise<void> => {
  const targetId = parseInt(req.params.targetId, 10);

  const businessDataList = await businessDataService.findByTargetId(targetId);

  successResponse(res, businessDataList, 'Business data retrieved successfully');
};

export const findByDataSource = async (req: Request, res: Response): Promise<void> => {
  const dataSource = req.params.dataSource;

  const businessDataList = await businessDataService.findByDataSource(dataSource);

  successResponse(res, businessDataList, 'Business data retrieved successfully');
};

export const findByDataType = async (req: Request, res: Response): Promise<void> => {
  const dataType = req.params.dataType;

  const businessDataList = await businessDataService.findByDataType(dataType);

  successResponse(res, businessDataList, 'Business data retrieved successfully');
};

export const findByDataPeriod = async (req: Request, res: Response): Promise<void> => {
  const dataPeriod = req.params.dataPeriod;

  const businessDataList = await businessDataService.findByDataPeriod(dataPeriod);

  successResponse(res, businessDataList, 'Business data retrieved successfully');
};

export const findByTargetAndPeriod = async (req: Request, res: Response): Promise<void> => {
  const targetId = parseInt(req.params.targetId, 10);
  const dataPeriod = req.params.dataPeriod;

  const businessDataList = await businessDataService.findByTargetAndPeriod(targetId, dataPeriod);

  successResponse(res, businessDataList, 'Business data retrieved successfully');
};

export const findByExternalId = async (req: Request, res: Response): Promise<void> => {
  const externalId = req.params.externalId;

  const businessData = await businessDataService.findByExternalId(externalId);

  successResponse(res, businessData, 'Business data retrieved successfully');
};

export const getStatistics = async (req: Request, res: Response): Promise<void> => {
  const targetId = req.query.targetId ? parseInt(req.query.targetId as string, 10) : undefined;

  const statistics = await businessDataService.getStatistics(targetId);

  successResponse(res, statistics, 'Statistics retrieved successfully');
};

export const bulkCreate = async (req: Request, res: Response): Promise<void> => {
  const dtos = req.body as CreateBusinessDataDto[];
  const userId = (req as UserRequest).user?.userId as number;

  const businessDataList = await businessDataService.bulkCreate(dtos, userId);

  createdResponse(res, businessDataList, 'Business data created successfully');
};

export const bulkUpsert = async (req: Request, res: Response): Promise<void> => {
  const dtos = req.body as CreateBusinessDataDto[];
  const userId = (req as UserRequest).user?.userId as number;

  const businessDataList = await businessDataService.bulkUpsert(dtos, userId);

  successResponse(res, businessDataList, 'Business data upserted successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByTargetId,
  findByDataSource,
  findByDataType,
  findByDataPeriod,
  findByTargetAndPeriod,
  findByExternalId,
  getStatistics,
  bulkCreate,
  bulkUpsert,
};
