import mongoose from 'mongoose';
import { env } from '../../config/env.js';

export const connectMongoDB = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
};

// Connection lifecycle events
mongoose.connection.on('connected', () => {
  console.log('MongoDB connection established');
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});

// Close MongoDB connection
export const disconnectMongoDB = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log('MongoDB disconnected successfully');
};
