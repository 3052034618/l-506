import { Request, Response, NextFunction } from 'express';
import * as Joi from 'joi';
import { validateWithJoi, validateWithClass } from '../utils/validation';
import { badRequestResponse } from '../utils/response';
import { QueryParams } from '../types';
import { paginationSchema } from '../utils/validation';

export const validateBody = (schema: Joi.ObjectSchema | (new () => object)) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (schema instanceof Joi.ObjectSchema) {
        req.body = await validateWithJoi(schema, req.body);
      } else {
        req.body = await validateWithClass(schema, req.body);
      }
      next();
    } catch (error) {
      badRequestResponse(res, error.message, error.code, error.details);
    }
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.params = await validateWithJoi(schema, req.params);
      next();
    } catch (error) {
      badRequestResponse(res, error.message, error.code, error.details);
    }
  };
};

export const validateQuery = (schema: Joi.ObjectSchema = paginationSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.query = await validateWithJoi(schema, req.query) as QueryParams;
      next();
    } catch (error) {
      badRequestResponse(res, error.message, error.code, error.details);
    }
  };
};

export const validateFiles = (schema: Joi.ObjectSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filesData = req.files || { file: req.file };
      await validateWithJoi(schema, filesData);
      next();
    } catch (error) {
      badRequestResponse(res, error.message, error.code, error.details);
    }
  };
};

export const validate = (options: {
  body?: Joi.ObjectSchema | (new () => object);
  params?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
  files?: Joi.ObjectSchema;
}) => {
  const middlewares: Array<(req: Request, res: Response, next: NextFunction) => Promise<void>> = [];

  if (options.body) {
    middlewares.push(validateBody(options.body));
  }
  if (options.params) {
    middlewares.push(validateParams(options.params));
  }
  if (options.query) {
    middlewares.push(validateQuery(options.query));
  }
  if (options.files) {
    middlewares.push(validateFiles(options.files));
  }

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    for (const middleware of middlewares) {
      await new Promise<void>((resolve, reject) => {
        middleware(req, res, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
    next();
  };
};

export default {
  body: validateBody,
  params: validateParams,
  query: validateQuery,
  files: validateFiles,
  validate,
};
