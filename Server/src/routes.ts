
import { Router } from 'express';

const router = Router();

// API version
const API_VERSION = '/api/v1';

// Health check / API information
router.get(API_VERSION, (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to RideMate API',
    version: '1.0.0',
  });
});


export default router;
