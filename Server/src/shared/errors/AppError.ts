export interface AppErrorDetail {
  path: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: AppErrorDetail[];
  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    details?: AppErrorDetail[],
  ) {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    this.name = 'AppError';

    Error.captureStackTrace(this, this.constructor);
  }
}
