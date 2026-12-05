import { Router } from 'express';
import authRoutes from './modules/auth/routes/auth.routes.js';
import userRoutes from './modules/users/routes/user.routes.js';
const router = Router();

const API_VERSION = '/api/v1';

router.get(API_VERSION, (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to RideMate API',
    version: '1.0.0',
  });
});

router.use(`${API_VERSION}/auth`, authRoutes);
router.use(`${API_VERSION}/users`, userRoutes);
export default router;
