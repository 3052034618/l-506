import { Request, Response } from 'express';
import * as Joi from 'joi';
import { authService, RegisterDto, LoginDto } from '../services/auth.service';
import { successResponse, createdResponse, noContentResponse } from '../utils/response';
import { JwtPayload, UserRequest } from '../types';
import { logger } from '../utils/logger';

export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).alphanum().required().messages({
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username cannot exceed 50 characters',
    'string.alphanum': 'Username can only contain letters and numbers',
    'string.empty': 'Username is required',
  }),
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Invalid email format',
    'string.empty': 'Email is required',
  }),
  password: Joi.string().min(8).max(128).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'string.empty': 'Password is required',
  }),
  phone: Joi.string().pattern(/^1[3-9]\d{9}$/).optional().messages({
    'string.pattern.base': 'Invalid phone number format',
  }),
  nickname: Joi.string().min(2).max(50).optional().messages({
    'string.min': 'Nickname must be at least 2 characters',
    'string.max': 'Nickname cannot exceed 50 characters',
  }),
});

export const loginSchema = Joi.object({
  username: Joi.string().required().messages({
    'string.empty': 'Username or email is required',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
  }),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'string.empty': 'Refresh token is required',
  }),
});

export const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required().messages({
    'string.empty': 'Old password is required',
  }),
  newPassword: Joi.string().min(8).max(128).required().messages({
    'string.min': 'New password must be at least 8 characters',
    'string.max': 'New password cannot exceed 128 characters',
    'string.empty': 'New password is required',
  }),
});

export const resetPasswordSchema = Joi.object({
  email: Joi.string().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Invalid email format',
    'string.empty': 'Email is required',
  }),
});

export const register = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as RegisterDto;
  const user = await authService.register(dto);
  
  createdResponse(res, {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    nickname: user.nickname,
    createdAt: user.createdAt,
  }, 'Registration successful');
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const dto = req.body as LoginDto;
  const ip = req.ip || req.socket.remoteAddress || '';
  
  const result = await authService.login(dto, ip);
  
  successResponse(res, result, 'Login successful');
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  const result = await authService.refreshToken(refreshToken);
  
  successResponse(res, result, 'Token refreshed successfully');
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as UserRequest).user?.userId as number;
  const token = req.headers.authorization || '';
  
  await authService.logout(userId, token);
  
  noContentResponse(res);
};

export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as UserRequest).user?.userId as number;
  
  const user = await authService.getCurrentUser(userId);
  
  successResponse(res, user, 'User profile retrieved successfully');
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as UserRequest).user?.userId as number;
  const { oldPassword, newPassword } = req.body;
  
  await authService.changePassword(userId, oldPassword, newPassword);
  
  successResponse(res, null, 'Password changed successfully');
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  
  await authService.resetPassword(email);
  
  successResponse(res, null, 'If the email exists, a reset link has been sent');
};

export default {
  register,
  login,
  refreshToken,
  logout,
  getCurrentUser,
  changePassword,
  resetPassword,
};
