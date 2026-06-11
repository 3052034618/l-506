import { Router } from 'express';
import * as auditorAssignmentController from '../controllers/auditorAssignment.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createAuditorAssignmentSchema,
  updateAuditorAssignmentSchema,
  updateRoleSchema,
  updateWorkloadSchema,
} from '../controllers/auditorAssignment.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.findAll
);

router.get(
  '/project/:projectId',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.findByProjectId
);

router.get(
  '/project/:projectId/auditors',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.getProjectAuditors
);

router.get(
  '/project/:projectId/role/:role',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.findByProjectIdAndRole
);

router.get(
  '/auditor/:auditorId',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.findByAuditorId
);

router.get(
  '/auditor/:auditorId/workload',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.getAuditorWorkload
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.READ),
  auditorAssignmentController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.CREATE),
  validateBody(createAuditorAssignmentSchema),
  auditorAssignmentController.create
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.UPDATE),
  validateBody(updateAuditorAssignmentSchema),
  auditorAssignmentController.update
);

router.patch(
  '/:id/role',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.UPDATE),
  validateBody(updateRoleSchema),
  auditorAssignmentController.updateRole
);

router.patch(
  '/:id/workload',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.UPDATE),
  validateBody(updateWorkloadSchema),
  auditorAssignmentController.updateWorkload
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('auditor_assignment', PermissionAction.DELETE),
  auditorAssignmentController.remove
);

export default router;
