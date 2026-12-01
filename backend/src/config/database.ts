import mongoose from 'mongoose';
import { env } from './env';

let memoryServer: { stop: () => Promise<unknown> } | null = null;

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    if (!env.isProduction) {
      console.warn('⚠️ Local MongoDB unavailable, starting in-memory MongoDB...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      memoryServer = mongod;
      await mongoose.connect(mongod.getUri());
      console.log('✅ In-memory MongoDB connected successfully');
    } else {
      console.error('❌ MongoDB connection error:', error);
      process.exit(1);
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
