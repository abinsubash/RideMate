import express from 'express';
import type { Express } from 'express';
import routes from './routes.js';
import { notFoundMiddleware } from './shared/middleware/notFound.middleware.js';
import { errorMiddleware } from './shared/middleware/error.middleware.js';
import { apiRateLimiter } from './shared/middleware/rateLimit.middleware.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
const app: Express = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'RideMate API is running',
    timestamp: new Date().toISOString(),
  });
});

//Rate limiting
app.use('/api', apiRateLimiter);

// API routes
app.use(routes);

//NotFound Middleware
app.use(notFoundMiddleware);

//Error handling middleware
app.use(errorMiddleware);

export default app;
