import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { validateBody, validateParams, validateQuery } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createUserSchema,
  updateUserSchema,
  assignRolesSchema,
  userIdSchema,
} from '../controllers/user.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('user', PermissionAction.READ),
  validateQuery(),
  userController.findAll
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('user', PermissionAction.READ),
  validateParams(userIdSchema),
  userController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('user', PermissionAction.CREATE),
  validateBody(createUserSchema),
  userController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('user', PermissionAction.UPDATE),
  validateParams(userIdSchema),
  validateBody(updateUserSchema),
  userController.update
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('user', PermissionAction.DELETE),
  validateParams(userIdSchema),
  userController.remove
);

router.patch(
  '/:id/toggle-active',
  authMiddleware,
  requirePermission('user', PermissionAction.UPDATE),
  validateParams(userIdSchema),
  userController.toggleActive
);

router.post(
  '/:id/assign-roles',
  authMiddleware,
  requirePermission('user', PermissionAction.UPDATE),
  validateParams(userIdSchema),
  validateBody(assignRolesSchema),
  userController.assignRoles
);

export default router;
