import { Response } from 'express';
import { ApiResponse, PaginatedResult } from '../types';

export const successResponse = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): Response<ApiResponse<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: Date.now(),
  });
};

export const paginatedResponse = <T>(
  res: Response,
  data: T[],
  page: number,
  pageSize: number,
  total: number,
  message: string = 'Success',
  statusCode: number = 200
): Response<ApiResponse<PaginatedResult<T>>> => {
  const totalPages = Math.ceil(total / pageSize);
  const result: PaginatedResult<T> = {
    data,
    meta: {
      page,
      pageSize,
      total,
      totalPages,
    },
  };

  return res.status(statusCode).json({
    success: true,
    message,
    data: result,
    timestamp: Date.now(),
  });
};

export const errorResponse = (
  res: Response,
  message: string = 'Internal Server Error',
  statusCode: number = 500,
  code: string = 'INTERNAL_ERROR',
  details?: any
): Response<ApiResponse> => {
  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
      details,
    },
    timestamp: Date.now(),
  });
};

export const createdResponse = <T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully'
): Response<ApiResponse<T>> => {
  return successResponse(res, data, message, 201);
};

export const noContentResponse = (res: Response): Response => {
  return res.status(204).send();
};

export const badRequestResponse = (
  res: Response,
  message: string = 'Bad Request',
  code: string = 'BAD_REQUEST',
  details?: any
): Response<ApiResponse> => {
  return errorResponse(res, message, 400, code, details);
};

export const unauthorizedResponse = (
  res: Response,
  message: string = 'Unauthorized',
  code: string = 'UNAUTHORIZED',
  details?: any
): Response<ApiResponse> => {
  return errorResponse(res, message, 401, code, details);
};

export const forbiddenResponse = (
  res: Response,
  message: string = 'Forbidden',
  code: string = 'FORBIDDEN',
  details?: any
): Response<ApiResponse> => {
  return errorResponse(res, message, 403, code, details);
};

export const notFoundResponse = (
  res: Response,
  message: string = 'Resource not found',
  code: string = 'NOT_FOUND',
  details?: any
): Response<ApiResponse> => {
  return errorResponse(res, message, 404, code, details);
};

export const conflictResponse = (
  res: Response,
  message: string = 'Conflict',
  code: string = 'CONFLICT',
  details?: any
): Response<ApiResponse> => {
  return errorResponse(res, message, 409, code, details);
};

export default {
  success: successResponse,
  paginated: paginatedResponse,
  error: errorResponse,
  created: createdResponse,
  noContent: noContentResponse,
  badRequest: badRequestResponse,
  unauthorized: unauthorizedResponse,
  forbidden: forbiddenResponse,
  notFound: notFoundResponse,
  conflict: conflictResponse,
};
