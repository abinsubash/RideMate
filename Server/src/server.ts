import { env } from './config/env.js';
import {
  connectMongoDB,
  disconnectMongoDB,
} from './infrastructure/database/mongo.js';
import {
  connectRedis,
  disconnectRedis,
} from './infrastructure/redis/redis.client.js';

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectMongoDB();

    // Connect to Redis
    await connectRedis();

    // Import app only after Redis is connected
    const { default: app } = await import('./app.js');

    // Start HTTP server
    const server = app.listen(env.PORT, () => {
      console.log(`
      🚀 RideMate API started successfully

      Environment : ${env.NODE_ENV}
      Port        : ${env.PORT}
      Health      : http://localhost:${env.PORT}/health
      API         : http://localhost:${env.PORT}/api/v1
      `);
    });

    // Keep your existing server error and shutdown handlers here.

    server.on('error', (error: NodeJS.ErrnoException) => {
      console.error('HTTP server error:', error);
      process.exitCode = 1;
    });

    let isShuttingDown = false;

    const shutdown = (signal: NodeJS.Signals): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;
      console.log(`${signal} received. Shutting down...`);

      server.close(async (error) => {
        try {
          if (error) {
            console.error('HTTP server shutdown error:', error);
            process.exitCode = 1;
          }

          await disconnectRedis();
          await disconnectMongoDB();

          console.log('RideMate server shut down successfully.');
        } catch (shutdownError) {
          console.error('Shutdown failed:', shutdownError);
          process.exitCode = 1;
        }
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Server startup failed:', error);

    // Clean up any connections established before startup failed
    await Promise.allSettled([disconnectRedis(), disconnectMongoDB()]);

    process.exit(1);
  }
};

void startServer();
