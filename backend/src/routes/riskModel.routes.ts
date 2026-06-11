import { Router } from 'express';
import * as riskModelController from '../controllers/riskModel.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createRiskModelSchema,
  updateRiskModelSchema,
} from '../controllers/riskModel.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findAll
);

router.get(
  '/active',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findActive
);

router.get(
  '/created-by/:createdBy',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findByCreatedBy
);

router.get(
  '/code/:code',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findByCode
);

router.get(
  '/code/:code/latest',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findLatestByCode
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.READ),
  riskModelController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.CREATE),
  validateBody(createRiskModelSchema),
  riskModelController.create
);

router.post(
  '/:id/version',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.CREATE),
  riskModelController.createNewVersion
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.UPDATE),
  validateBody(updateRiskModelSchema),
  riskModelController.update
);

router.patch(
  '/:id/toggle',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.UPDATE),
  riskModelController.toggleActive
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('risk_model', PermissionAction.DELETE),
  riskModelController.remove
);

export default router;
