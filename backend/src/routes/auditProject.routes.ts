import { Router } from 'express';
import * as auditProjectController from '../controllers/auditProject.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createAuditProjectSchema,
  updateAuditProjectSchema,
  updateStatusSchema,
  updateRiskScoreSchema,
} from '../controllers/auditProject.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findAll
);

router.get(
  '/plan/:planId',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findByPlanId
);

router.get(
  '/plan/:planId/stats',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.getProjectStats
);

router.get(
  '/target/:targetId',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findByTargetId
);

router.get(
  '/risk-level/:riskLevel',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findByRiskLevel
);

router.get(
  '/status/:status',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findByStatus
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.READ),
  auditProjectController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.CREATE),
  validateBody(createAuditProjectSchema),
  auditProjectController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.UPDATE),
  validateBody(updateAuditProjectSchema),
  auditProjectController.update
);

router.patch(
  '/:id/status',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.UPDATE),
  validateBody(updateStatusSchema),
  auditProjectController.updateStatus
);

router.patch(
  '/:id/risk-score',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.UPDATE),
  validateBody(updateRiskScoreSchema),
  auditProjectController.updateRiskScore
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('audit_project', PermissionAction.DELETE),
  auditProjectController.remove
);

export default router;
