import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { validateBody } from '../middleware/validation.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  resetPasswordSchema,
} from '../controllers/auth.controller';

const router = Router();

router.post(
  '/register',
  validateBody(registerSchema),
  authController.register
);

router.post(
  '/login',
  validateBody(loginSchema),
  authController.login
);

router.post(
  '/refresh',
  validateBody(refreshTokenSchema),
  authController.refreshToken
);

router.post(
  '/logout',
  authMiddleware,
  authController.logout
);

router.get(
  '/me',
  authMiddleware,
  authController.getCurrentUser
);

router.put(
  '/change-password',
  authMiddleware,
  validateBody(changePasswordSchema),
  authController.changePassword
);

router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  authController.resetPassword
);

export default router;
