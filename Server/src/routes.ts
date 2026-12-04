import { Router } from 'express';
import authRoutes from './modules/auth/routes/auth.routes.js';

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

export default router;
