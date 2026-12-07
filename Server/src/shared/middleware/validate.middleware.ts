import type { RequestHandler } from 'express';
import { z } from 'zod';

import { HTTP_STATUS } from '../constants/http.constants.js';
import { AppError } from '../errors/AppError.js';

export const validate = (schema: z.ZodType): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      const message = details
        .map((issue) => `${issue.path}: ${issue.message}`)
        .join(', ');

      return next(
        new AppError(
          message || 'Request validation failed',
          HTTP_STATUS.BAD_REQUEST,
          true,
          details,
        ),
      );
    }

    const validatedData = result.data as {
      body?: unknown;
      params?: unknown;
      query?: unknown;
    };

    res.locals.validated = validatedData;
    if (validatedData.body !== undefined) {
      req.body = validatedData.body;
    }

    next();
  };
};
