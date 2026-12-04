import { RequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';

export const notFoundMiddleware: RequestHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};
