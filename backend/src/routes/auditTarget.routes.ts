import { Router } from 'express';
import * as auditTargetController from '../controllers/auditTarget.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createAuditTargetSchema,
  updateAuditTargetSchema,
} from '../controllers/auditTarget.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findAll
);

router.get(
  '/active',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findActive
);

router.get(
  '/type/:type',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findByType
);

router.get(
  '/department/:department',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findByDepartment
);

router.get(
  '/code/:code',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findByCode
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.READ),
  auditTargetController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.CREATE),
  validateBody(createAuditTargetSchema),
  auditTargetController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.UPDATE),
  validateBody(updateAuditTargetSchema),
  auditTargetController.update
);

router.patch(
  '/:id/toggle',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.UPDATE),
  auditTargetController.toggleActive
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('audit_target', PermissionAction.DELETE),
  auditTargetController.remove
);

export default router;
