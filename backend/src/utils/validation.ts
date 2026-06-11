import * as Joi from 'joi';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ValidationError as AppValidationError } from './errors';

export const validateWithJoi = async <T>(
  schema: Joi.ObjectSchema<T>,
  data: any
): Promise<T> => {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    allowUnknown: false,
  });

  if (error) {
    const details = error.details.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));
    throw new AppValidationError('Validation failed', 'VALIDATION_ERROR', details);
  }

  return value as T;
};

export const validateWithClass = async <T extends object>(
  dtoClass: new () => T,
  data: any
): Promise<T> => {
  const instance = plainToInstance(dtoClass, data);
  const errors: ValidationError[] = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
    validationError: { target: false, value: false },
  });

  if (errors.length > 0) {
    const details = errors.map((err) => ({
      field: err.property,
      messages: Object.values(err.constraints || {}),
      children: err.children?.map((child) => ({
        field: child.property,
        messages: Object.values(child.constraints || {}),
      })),
    }));
    throw new AppValidationError('Validation failed', 'VALIDATION_ERROR', details);
  }

  return instance;
};

export const emailSchema = Joi.string()
  .email({ tlds: { allow: false } })
  .required()
  .messages({
    'string.email': 'Invalid email format',
    'string.empty': 'Email is required',
  });

export const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    'string.empty': 'Password is required',
  });

export const usernameSchema = Joi.string()
  .min(3)
  .max(50)
  .alphanum()
  .required()
  .messages({
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username cannot exceed 50 characters',
    'string.alphanum': 'Username can only contain letters and numbers',
    'string.empty': 'Username is required',
  });

export const idSchema = Joi.number()
  .integer()
  .positive()
  .required()
  .messages({
    'number.base': 'ID must be a number',
    'number.integer': 'ID must be an integer',
    'number.positive': 'ID must be a positive number',
    'any.required': 'ID is required',
  });

export const paginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .optional(),
  pageSize: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .optional(),
  sortBy: Joi.string().optional(),
  sortOrder: Joi.string()
    .valid('ASC', 'DESC')
    .default('DESC')
    .optional(),
  search: Joi.string().optional(),
});

export const uuidSchema = Joi.string()
  .uuid()
  .required()
  .messages({
    'string.guid': 'Invalid UUID format',
    'string.empty': 'UUID is required',
  });

export const phoneSchema = Joi.string()
  .pattern(/^1[3-9]\d{9}$/)
  .required()
  .messages({
    'string.pattern.base': 'Invalid phone number format',
    'string.empty': 'Phone number is required',
  });

export default {
  validateWithJoi,
  validateWithClass,
  emailSchema,
  passwordSchema,
  usernameSchema,
  idSchema,
  paginationSchema,
  uuidSchema,
  phoneSchema,
};
