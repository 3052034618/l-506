import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { errorResponse } from '../utils/response';
import { handleError, AppError } from '../utils/errors';
import { config } from '../config';
import { logger } from '../utils/logger';

export const errorMiddleware = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): Response => {
  const appError = handleError(error);

  logger.error(
    `${req.method} ${req.url} - ${appError.statusCode} - ${appError.message}`,
    error,
    {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.userId,
    }
  );

  if (error instanceof MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return errorResponse(
        res,
        `File too large. Maximum size is ${config.upload.maxSize / 1024 / 1024}MB`,
        400,
        'FILE_TOO_LARGE'
      );
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return errorResponse(
        res,
        'Unexpected file field',
        400,
        'UNEXPECTED_FILE',
        error.field
      );
    }
    return errorResponse(res, 'File upload error', 400, 'UPLOAD_ERROR', error.message);
  }

  if (error.type === 'entity.parse.failed') {
    return errorResponse(res, 'Invalid JSON payload', 400, 'INVALID_JSON');
  }

  if (appError.isOperational) {
    return errorResponse(
      res,
      appError.message,
      appError.statusCode,
      appError.code,
      config.isDevelopment ? appError.details : undefined
    );
  }

  if (config.isDevelopment) {
    return errorResponse(
      res,
      appError.message,
      appError.statusCode,
      appError.code,
      {
        stack: error.stack,
        details: appError.details,
      }
    );
  }

  return errorResponse(
    res,
    'An unexpected error occurred',
    500,
    'INTERNAL_ERROR'
  );
};

export const notFoundMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  errorResponse(res, `Route ${req.method} ${req.url} not found`, 404, 'ROUTE_NOT_FOUND');
};

export default {
  error: errorMiddleware,
  notFound: notFoundMiddleware,
};
