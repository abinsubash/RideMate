
import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(`
  🚀 RideMate API started successfully

  Environment : ${env.NODE_ENV}
  Port        : ${env.PORT}
  Health      : http://localhost:${env.PORT}/health
  API         : http://localhost:${env.PORT}/api/v1
  `);
});

// Handle server errors
server.on('error', (error: NodeJS.ErrnoException) => {
  console.error('HTTP server error:', error);
  process.exitCode = 1;
});

// Graceful shutdown
let isShuttingDown = false;

const shutdown = (signal: NodeJS.Signals): void => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  server.close((error) => {
    if (error) {
      console.error('Shutdown error:', error);
      process.exitCode = 1;
      return;
    }

    console.log('RideMate server closed successfully.');
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
