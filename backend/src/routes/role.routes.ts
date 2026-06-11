import { Router } from 'express';
import * as roleController from '../controllers/role.controller';
import { validateBody, validateParams, validateQuery } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createRoleSchema,
  updateRoleSchema,
  assignPermissionsSchema,
  roleIdSchema,
} from '../controllers/role.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('role', PermissionAction.READ),
  validateQuery(),
  roleController.findAll
);

router.get(
  '/active',
  authMiddleware,
  requirePermission('role', PermissionAction.READ),
  roleController.findAllActive
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('role', PermissionAction.READ),
  validateParams(roleIdSchema),
  roleController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('role', PermissionAction.CREATE),
  validateBody(createRoleSchema),
  roleController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('role', PermissionAction.UPDATE),
  validateParams(roleIdSchema),
  validateBody(updateRoleSchema),
  roleController.update
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('role', PermissionAction.DELETE),
  validateParams(roleIdSchema),
  roleController.remove
);

router.patch(
  '/:id/toggle-active',
  authMiddleware,
  requirePermission('role', PermissionAction.UPDATE),
  validateParams(roleIdSchema),
  roleController.toggleActive
);

router.post(
  '/:id/assign-permissions',
  authMiddleware,
  requirePermission('role', PermissionAction.UPDATE),
  validateParams(roleIdSchema),
  validateBody(assignPermissionsSchema),
  roleController.assignPermissions
);

export default router;
