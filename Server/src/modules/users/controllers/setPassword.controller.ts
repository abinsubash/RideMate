import type { Request, Response, NextFunction } from 'express';
import { setPasswordService } from '../services/setPassword/setPassword.service.js';

export const setPasswordController = {
  set: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await setPasswordService.execute(
        req.user!.userId,
        req.body,
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },
};