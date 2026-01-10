import mongoose, { Connection, Mongoose } from 'mongoose';

interface MongooseCache {
  conn: Connection | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

const globalCache = global.mongoose ?? { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = globalCache;
}

export async function connectToDatabase(): Promise<Connection> {
  if (globalCache.conn) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: process.env.MONGODB_DB,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  const mongooseInstance = await globalCache.promise;

  globalCache.conn = mongooseInstance.connection;

  return globalCache.conn;
}

export default connectToDatabase;
