import { Router } from 'express';
import * as businessDataController from '../controllers/businessData.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { PermissionAction } from '../types';
import {
  createBusinessDataSchema,
  updateBusinessDataSchema,
  bulkCreateBusinessDataSchema,
  bulkUpsertBusinessDataSchema,
} from '../controllers/businessData.controller';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findAll
);

router.get(
  '/statistics',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.getStatistics
);

router.get(
  '/target/:targetId',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByTargetId
);

router.get(
  '/source/:dataSource',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByDataSource
);

router.get(
  '/type/:dataType',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByDataType
);

router.get(
  '/period/:dataPeriod',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByDataPeriod
);

router.get(
  '/target/:targetId/period/:dataPeriod',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByTargetAndPeriod
);

router.get(
  '/external/:externalId',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findByExternalId
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('business_data', PermissionAction.READ),
  businessDataController.findById
);

router.post(
  '/',
  authMiddleware,
  requirePermission('business_data', PermissionAction.CREATE),
  validateBody(createBusinessDataSchema),
  businessDataController.create
);

router.post(
  '/bulk',
  authMiddleware,
  requirePermission('business_data', PermissionAction.CREATE),
  validateBody(bulkCreateBusinessDataSchema),
  businessDataController.bulkCreate
);

router.post(
  '/bulk-upsert',
  authMiddleware,
  requirePermission('business_data', PermissionAction.CREATE),
  validateBody(bulkUpsertBusinessDataSchema),
  businessDataController.bulkUpsert
);

router.put(
  '/:id',
  authMiddleware,
  requirePermission('business_data', PermissionAction.UPDATE),
  validateBody(updateBusinessDataSchema),
  businessDataController.update
);

router.delete(
  '/:id',
  authMiddleware,
  requirePermission('business_data', PermissionAction.DELETE),
  businessDataController.remove
);

export default router;
