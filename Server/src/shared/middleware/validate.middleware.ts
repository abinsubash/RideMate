import type { RequestHandler } from 'express';
import { z } from 'zod';

import { HTTP_STATUS } from '../constants/http.constants.js';
import { AppError } from '../errors/AppError.js';

export const validate = (schema: z.ZodType): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.join('.');
          return `${path}: ${issue.message}`;
        })
        .join(', ');

      return next(new AppError(message, HTTP_STATUS.BAD_REQUEST));
    }

    const validatedData = result.data as {
      body?: unknown;
      params?: unknown;
      query?: unknown;
    };

    if (validatedData.body !== undefined) {
      req.body = validatedData.body;
    }

    next();
  };
};
