import { Router } from 'express';
import * as riskScoreController from '../controllers/riskScore.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createRiskScoreSchema,
  updateRiskScoreSchema,
  bulkCreateRiskScoreSchema,
} from '../controllers/riskScore.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findAll
);

router.get(
  '/statistics/risk-level-count',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.getRiskLevelCount
);

router.get(
  '/statistics/average-score/:periodType/:startDate/:endDate',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.getAverageScoreByPeriod
);

router.get(
  '/target/:targetId',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findByTargetId
);

router.get(
  '/target/:targetId/latest',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findLatestByTargetId
);

router.get(
  '/model/:modelId',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findByModelId
);

router.get(
  '/level/:riskLevel',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findByRiskLevel
);

router.get(
  '/period/:periodType/:periodValue',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findByPeriod
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.READ),
  riskScoreController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.CREATE),
  validateBody(createRiskScoreSchema),
  riskScoreController.create
);

router.post(
  '/bulk',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.CREATE),
  validateBody(bulkCreateRiskScoreSchema),
  riskScoreController.bulkCreate
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.UPDATE),
  validateBody(updateRiskScoreSchema),
  riskScoreController.update
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('risk_score', PermissionAction.DELETE),
  riskScoreController.remove
);

export default router;
