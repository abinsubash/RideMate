declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
      };
    }

    interface Locals {
      validated?: {
        body?: unknown;
        params?: unknown;
        query?: unknown;
      };
    }
  }
}

export {};
