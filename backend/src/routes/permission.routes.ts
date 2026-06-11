import { Router } from 'express';
import * as permissionController from '../controllers/permission.controller';
import { validateBody, validateParams, validateQuery } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createPermissionSchema,
  updatePermissionSchema,
  permissionIdSchema,
} from '../controllers/permission.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  validateQuery(),
  permissionController.findAll
);

router.get(
  '/active',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  permissionController.findAllActive
);

router.get(
  '/grouped',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  permissionController.groupByResource
);

router.get(
  '/resource/:resource',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  permissionController.findByResource
);

router.get(
  '/role/:roleId',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  permissionController.findByRoleId
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('permission', PermissionAction.READ),
  validateParams(permissionIdSchema),
  permissionController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('permission', PermissionAction.CREATE),
  validateBody(createPermissionSchema),
  permissionController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('permission', PermissionAction.UPDATE),
  validateParams(permissionIdSchema),
  validateBody(updatePermissionSchema),
  permissionController.update
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('permission', PermissionAction.DELETE),
  validateParams(permissionIdSchema),
  permissionController.remove
);

router.patch(
  '/:id/toggle-active',
  authMiddleware,
  requirePermission('permission', PermissionAction.UPDATE),
  validateParams(permissionIdSchema),
  permissionController.toggleActive
);

export default router;
