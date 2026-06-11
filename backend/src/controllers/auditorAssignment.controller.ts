import { Request, Response } from 'express';
import * as Joi from 'joi';
import { auditorAssignmentService, CreateAuditorAssignmentDto, UpdateAuditorAssignmentDto, AuditorAssignmentFilters } from '../services/auditorAssignment.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { AuditorRole } from '../models/AuditorAssignment';
import { QueryParams } from '../types';
import { logger } from '../utils/logger';

const validRoles = Object.values(AuditorRole);

export const createAuditorAssignmentSchema = Joi.object({
  projectId: Joi.number().integer().positive().required().messages({
    'number.base': 'Project ID must be a number',
    'number.integer': 'Project ID must be an integer',
    'number.positive': 'Project ID must be a positive number',
    'any.required': 'Project ID is required',
  }),
  auditorId: Joi.number().integer().positive().required().messages({
    'number.base': 'Auditor ID must be a number',
    'number.integer': 'Auditor ID must be an integer',
    'number.positive': 'Auditor ID must be a positive number',
    'any.required': 'Auditor ID is required',
  }),
  role: Joi.string().valid(...validRoles).optional().messages({
    'any.only': `Role must be one of: ${validRoles.join(', ')}`,
  }),
  workload: Joi.number().integer().min(0).max(100).optional().messages({
    'number.base': 'Workload must be a number',
    'number.integer': 'Workload must be an integer',
    'number.min': 'Workload must be at least 0',
    'number.max': 'Workload cannot exceed 100',
  }),
});

export const updateAuditorAssignmentSchema = Joi.object({
  role: Joi.string().valid(...validRoles).optional().messages({
    'any.only': `Role must be one of: ${validRoles.join(', ')}`,
  }),
  workload: Joi.number().integer().min(0).max(100).optional().messages({
    'number.base': 'Workload must be a number',
    'number.integer': 'Workload must be an integer',
    'number.min': 'Workload must be at least 0',
    'number.max': 'Workload cannot exceed 100',
  }),
});

export const updateRoleSchema = Joi.object({
  role: Joi.string().valid(...validRoles).required().messages({
    'any.only': `Role must be one of: ${validRoles.join(', ')}`,
    'any.required': 'Role is required',
  }),
});

export const updateWorkloadSchema = Joi.object({
  workload: Joi.number().integer().min(0).max(100).required().messages({
    'number.base': 'Workload must be a number',
    'number.integer': 'Workload must be an integer',
    'number.min': 'Workload must be at least 0',
    'number.max': 'Workload cannot exceed 100',
    'any.required': 'Workload is required',
  }),
});

export const create = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as CreateAuditorAssignmentDto;

  const assignment = await auditorAssignmentService.create(dto);

  createdResponse(res, {
    id: assignment.id,
    projectId: assignment.projectId,
    auditorId: assignment.auditorId,
    role: assignment.role,
    workload: assignment.workload,
    assignedAt: assignment.assignedAt,
    createdAt: assignment.createdAt,
  }, 'Auditor assignment created successfully');
};

export const findAll = async (req: Request, res: Response): Promise<void> => {
  const params: QueryParams = {
    page: req.query.page ? parseInt(req.query.page as string) : undefined,
    pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined,
    sortBy: req.query.sortBy as string,
    sortOrder: req.query.sortOrder as 'ASC' | 'DESC',
  };

  const filters: AuditorAssignmentFilters = {
    projectId: req.query.projectId ? parseInt(req.query.projectId as string) : undefined,
    auditorId: req.query.auditorId ? parseInt(req.query.auditorId as string) : undefined,
    role: req.query.role as AuditorRole,
    assignedAtFrom: req.query.assignedAtFrom as string,
    assignedAtTo: req.query.assignedAtTo as string,
  };

  const result = await auditorAssignmentService.findAll(params, filters);

  successResponse(res, result, 'Auditor assignments retrieved successfully');
};

export const findById = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const assignment = await auditorAssignmentService.findById(id);

  successResponse(res, assignment, 'Auditor assignment retrieved successfully');
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const dto = req.body as UpdateAuditorAssignmentDto;

  const assignment = await auditorAssignmentService.update(id, dto);

  successResponse(res, assignment, 'Auditor assignment updated successfully');
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);

  await auditorAssignmentService.delete(id);

  noContentResponse(res);
};

export const findByProjectId = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);
  const assignments = await auditorAssignmentService.findByProjectId(projectId);

  successResponse(res, assignments, 'Auditor assignments retrieved successfully');
};

export const findByAuditorId = async (req: Request, res: Response): Promise<void> => {
  const auditorId = parseInt(req.params.auditorId);
  const assignments = await auditorAssignmentService.findByAuditorId(auditorId);

  successResponse(res, assignments, 'Auditor assignments retrieved successfully');
};

export const findByProjectIdAndRole = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);
  const role = req.params.role as AuditorRole;
  const assignments = await auditorAssignmentService.findByProjectIdAndRole(projectId, role);

  successResponse(res, assignments, 'Auditor assignments retrieved successfully');
};

export const updateRole = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { role } = req.body;

  const assignment = await auditorAssignmentService.updateRole(id, role);

  successResponse(res, assignment, 'Auditor role updated successfully');
};

export const updateWorkload = async (req: Request, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const { workload } = req.body;

  const assignment = await auditorAssignmentService.updateWorkload(id, workload);

  successResponse(res, assignment, 'Auditor workload updated successfully');
};

export const getAuditorWorkload = async (req: Request, res: Response): Promise<void> => {
  const auditorId = parseInt(req.params.auditorId);
  const workload = await auditorAssignmentService.getAuditorWorkload(auditorId);

  successResponse(res, workload, 'Auditor workload retrieved successfully');
};

export const getProjectAuditors = async (req: Request, res: Response): Promise<void> => {
  const projectId = parseInt(req.params.projectId);
  const auditors = await auditorAssignmentService.getProjectAuditors(projectId);

  successResponse(res, auditors, 'Project auditors retrieved successfully');
};

export default {
  create,
  findAll,
  findById,
  update,
  remove,
  findByProjectId,
  findByAuditorId,
  findByProjectIdAndRole,
  updateRole,
  updateWorkload,
  getAuditorWorkload,
  getProjectAuditors,
};
