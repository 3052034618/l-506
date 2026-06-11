import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/helpers';
import { redisClient } from '../config/redis';
import { unauthorizedResponse } from '../utils/response';
import { JwtPayload, UserRequest } from '../types';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      unauthorizedResponse(res, 'Authorization token is required', 'NO_TOKEN');
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      unauthorizedResponse(res, 'Authorization token is required', 'NO_TOKEN');
      return;
    }

    const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      unauthorizedResponse(res, 'Token has been revoked', 'TOKEN_REVOKED');
      return;
    }

    const decoded = verifyToken(token);
    
    (req as UserRequest).user = decoded;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      unauthorizedResponse(res, 'Token has expired', 'TOKEN_EXPIRED');
      return;
    }
    if (error.name === 'JsonWebTokenError') {
      unauthorizedResponse(res, 'Invalid token', 'INVALID_TOKEN');
      return;
    }
    unauthorizedResponse(res, 'Authentication failed', 'AUTH_FAILED', error.message);
  }
};

export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      next();
      return;
    }

    const decoded = verifyToken(token);
    (req as UserRequest).user = decoded;

    next();
  } catch (error) {
    next();
  }
};

export const socketAuthMiddleware = async (
  socket: any,
  next: (err?: Error) => void
): Promise<void> => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error('Authentication token is required'));
    }

    const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      return next(new Error('Token has been revoked'));
    }

    const decoded = verifyToken(token);
    socket.user = decoded;

    next();
  } catch (error) {
    next(new Error('Authentication failed'));
  }
};

export default {
  required: authMiddleware,
  optional: optionalAuthMiddleware,
  socket: socketAuthMiddleware,
};
