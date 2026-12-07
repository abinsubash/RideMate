import type { RequestHandler } from 'express';

import { AppError } from '../../../shared/errors/AppError.js';
import { profileImageService } from '../services/profileImage/profileImage.composition.js';

function getStorageKey(res: Parameters<RequestHandler>[1]): string {
  return (res.locals.validated?.params as { key: string }).key;
}

export const profileImageController = {
  upload: (async (req, res) => {
    if (!req.file) {
      throw new AppError('A profile image file is required', 400);
    }

    const user = await profileImageService.upload(req.user!.userId, {
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });

    res.status(200).json({
      success: true,
      message: 'Profile image updated successfully',
      data: { user },
    });
  }) satisfies RequestHandler,

  remove: (async (req, res) => {
    const user = await profileImageService.remove(req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Profile image removed successfully',
      data: { user },
    });
  }) satisfies RequestHandler,

  getPublicImage: (async (req, res, next) => {
    const result = await profileImageService.openPublicImage(
      getStorageKey(res),
    );
    result.stream.on('error', (error) => {
      if (res.headersSent) {
        res.destroy(error);
      } else {
        next(error);
      }
    });

    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    result.stream.pipe(res);
  }) satisfies RequestHandler,
};
