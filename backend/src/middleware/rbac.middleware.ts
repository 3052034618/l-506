import { Request, Response, NextFunction } from 'express';
import { forbiddenResponse } from '../utils/response';
import { PermissionAction } from '../types';
import { logger } from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      permissions?: string[];
    }
  }
}

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required', 'AUTH_REQUIRED');
      return;
    }

    const userRole = (req.user as any).role;
    if (!userRole) {
      forbiddenResponse(res, 'User role not found', 'NO_ROLE');
      return;
    }

    if (!roles.includes(userRole)) {
      logger.warn(`Role access denied: required ${roles.join(', ')}, got ${userRole}`, {
        userId: req.user.userId,
        requiredRoles: roles,
        userRole,
      });
      forbiddenResponse(res, 'Insufficient role permissions', 'INSUFFICIENT_ROLE');
      return;
    }

    next();
  };
};

export const requirePermission = (resource: string, action: PermissionAction) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required', 'AUTH_REQUIRED');
      return;
    }

    const userPermissions = req.permissions || [];
    const requiredPermission = `${resource}:${action}`;
    const managePermission = `${resource}:manage`;
    const allManagePermission = '*:manage';

    const hasPermission = userPermissions.some(
      (perm) => perm === requiredPermission || perm === managePermission || perm === allManagePermission
    );

    if (!hasPermission) {
      logger.warn(`Permission access denied: required ${requiredPermission}`, {
        userId: req.user.userId,
        requiredPermission,
        userPermissions,
      });
      forbiddenResponse(res, 'Insufficient permissions', 'INSUFFICIENT_PERMISSION');
      return;
    }

    next();
  };
};

export const requireAnyPermission = (...permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required', 'AUTH_REQUIRED');
      return;
    }

    const userPermissions = req.permissions || [];
    const hasPermission = permissions.some((perm) => userPermissions.includes(perm));

    if (!hasPermission) {
      logger.warn(`Permission access denied: required any of ${permissions.join(', ')}`, {
        userId: req.user.userId,
        requiredPermissions: permissions,
        userPermissions,
      });
      forbiddenResponse(res, 'Insufficient permissions', 'INSUFFICIENT_PERMISSION');
      return;
    }

    next();
  };
};

export const requireAllPermissions = (...permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required', 'AUTH_REQUIRED');
      return;
    }

    const userPermissions = req.permissions || [];
    const hasAllPermissions = permissions.every((perm) => userPermissions.includes(perm));

    if (!hasAllPermissions) {
      const missingPermissions = permissions.filter((perm) => !userPermissions.includes(perm));
      logger.warn(`Permission access denied: missing ${missingPermissions.join(', ')}`, {
        userId: req.user.userId,
        requiredPermissions: permissions,
        missingPermissions,
        userPermissions,
      });
      forbiddenResponse(res, 'Insufficient permissions', 'INSUFFICIENT_PERMISSION');
      return;
    }

    next();
  };
};

export const requireOwnerOrRole = (ownerIdField: string = 'userId', ...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbiddenResponse(res, 'Authentication required', 'AUTH_REQUIRED');
      return;
    }

    const userRole = (req.user as any).role;
    if (userRole && roles.includes(userRole)) {
      next();
      return;
    }

    const resourceOwnerId = req.params[ownerIdField] || req.body[ownerIdField] || (req as any).resource?.[ownerIdField];
    if (!resourceOwnerId) {
      forbiddenResponse(res, 'Owner ID not found', 'NO_OWNER_ID');
      return;
    }

    if (String(resourceOwnerId) !== String(req.user.userId)) {
      logger.warn('Owner access denied', {
        userId: req.user.userId,
        resourceOwnerId,
        ownerIdField,
      });
      forbiddenResponse(res, 'Not the owner of this resource', 'NOT_OWNER');
      return;
    }

    next();
  };
};

export const loadPermissions = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    req.permissions = permissions;
    next();
  };
};

export default {
  requireRole,
  requirePermission,
  requireAnyPermission,
  requireAllPermissions,
  requireOwnerOrRole,
  loadPermissions,
};
