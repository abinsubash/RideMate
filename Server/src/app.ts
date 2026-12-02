
import express from 'express';
import type { Express } from 'express';
import routes from './routes.js';

const app: Express = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'RideMate API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use(routes);

export default app;
