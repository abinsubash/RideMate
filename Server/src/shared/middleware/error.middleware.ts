import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  let statusCode = 500;
  let message = 'Internal server error';
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }
  if (statusCode === 500) {
    console.log('Unexpected error :', error);
  }
  res.status(statusCode).json({
    success: false,
    message,
  });
};
