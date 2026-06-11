import { Router } from 'express';
import * as auditPlanController from '../controllers/auditPlan.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createAuditPlanSchema,
  updateAuditPlanSchema,
  approveAuditPlanSchema,
} from '../controllers/auditPlan.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.READ),
  auditPlanController.findAll
);

router.get(
  '/year/:year',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.READ),
  auditPlanController.findByYear
);

router.get(
  '/status/:status',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.READ),
  auditPlanController.findByStatus
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.READ),
  auditPlanController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.CREATE),
  validateBody(createAuditPlanSchema),
  auditPlanController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.UPDATE),
  validateBody(updateAuditPlanSchema),
  auditPlanController.update
);

router.post(
  '/:id/approve',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.UPDATE),
  validateBody(approveAuditPlanSchema),
  auditPlanController.approve
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('audit_plan', PermissionAction.DELETE),
  auditPlanController.remove
);

export default router;
