import { createClient } from 'redis';
import { env } from '../../config/env.js';

export const redisClient = createClient({
  url: env.REDIS_URL,
});

// Connection lifecycle events
redisClient.on('connect', () => {
  console.log('Redis connection established');
});

redisClient.on('ready', () => {
  console.log('Redis client is ready');
});

redisClient.on('reconnecting', () => {
  console.warn('Redis reconnecting...');
});

redisClient.on('error', (error) => {
  console.error('Redis connection error:', error);
});

redisClient.on('end', () => {
  console.warn('Redis connection closed');
});

// Connect to Redis
export const connectRedis = async (): Promise<void> => {
  try {
    await redisClient.connect();
    console.log('Redis connected successfully');
  } catch (error) {
    console.error('Redis connection failed:', error);
    throw error;
  }
};

// Disconnect Redis
export const disconnectRedis = async (): Promise<void> => {
  if (redisClient.isOpen) {
    await redisClient.close();
    console.log('Redis disconnected successfully');
  }
};
