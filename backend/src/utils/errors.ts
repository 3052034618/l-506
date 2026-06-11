export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: any;
  public isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad Request', code: string = 'BAD_REQUEST', details?: any) {
    super(message, 400, code, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized', code: string = 'UNAUTHORIZED', details?: any) {
    super(message, 401, code, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden', code: string = 'FORBIDDEN', details?: any) {
    super(message, 403, code, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found', code: string = 'NOT_FOUND', details?: any) {
    super(message, 404, code, details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict', code: string = 'CONFLICT', details?: any) {
    super(message, 409, code, details);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation Error', code: string = 'VALIDATION_ERROR', details?: any) {
    super(message, 400, code, details);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database Error', code: string = 'DATABASE_ERROR', details?: any) {
    super(message, 500, code, details);
  }
}

export const handleError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error.name === 'JsonWebTokenError') {
    return new UnauthorizedError('Invalid token', 'INVALID_TOKEN');
  }

  if (error.name === 'TokenExpiredError') {
    return new UnauthorizedError('Token has expired', 'TOKEN_EXPIRED');
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((err: any) => ({
      field: err.path,
      message: err.message,
    }));
    return new ValidationError('Validation failed', 'VALIDATION_ERROR', details);
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return new ConflictError('Duplicate entry', 'DUPLICATE_ENTRY', error.message);
  }

  if (error.code === 'ENOENT') {
    return new NotFoundError('File not found', 'FILE_NOT_FOUND', error.path);
  }

  if (error.message?.includes('duplicate key')) {
    return new ConflictError('Duplicate key constraint violation', 'DUPLICATE_KEY', error.message);
  }

  return new AppError(error.message || 'Internal Server Error', 500, 'INTERNAL_ERROR', error);
};

export default {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  DatabaseError,
  handleError,
};
