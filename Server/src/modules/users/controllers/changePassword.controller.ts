import type { Request, Response, NextFunction } from 'express';
import { changePasswordService } from '../services/changePassword/changePassword.service.js';

export const changePasswordController = {
  update: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await changePasswordService.execute(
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
