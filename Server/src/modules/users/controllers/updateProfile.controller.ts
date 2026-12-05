import type { Request, Response, NextFunction } from 'express';
import type { UpdateProfileInput } from '../schemas/user.schema.js';
import { updateProfileService } from '../services/updateProfile/updateProfile.service.js';

export const updateProfileController = {
  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body as UpdateProfileInput;

      const user = await updateProfileService.execute({
        userId: req.user!.userId,
        data,
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  },
};
