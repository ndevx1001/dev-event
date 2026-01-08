import mongoose, { Connection, Mongoose } from 'mongoose';

/**
 * Connection state stored in the global scope so that
 * - hot reloads in development do not create new connections on every change
 * - the same connection can be reused across API route invocations
 */
interface MongooseCache {
  conn: Connection | null;
  promise: Promise<Mongoose> | null;
}

// Augment the NodeJS global type so TypeScript knows about our cache
// eslint-disable-next-line no-var
declare global {
  // `var` is required here because `global` in Node.js is structurally typed
  // and Next.js runtime expects values to be attached like `global.mongoose`.
  // This is safe and only used for caching between reloads.
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  // Fail fast in a controlled way if the environment variable is missing.
  // This prevents the app from running in an invalid configuration.
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

// Initialize the cache on the global object if it does not exist yet.
const globalCache = global.mongoose ?? { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = globalCache;
}

/**
 * Establishes (or reuses) a cached MongoDB connection using Mongoose.
 *
 * This function is safe to call from anywhere in your backend code
 * (e.g. API routes, server components, server actions).
 */
export async function connectToDatabase(): Promise<Connection> {
  // If a connection is already established, reuse it.
  if (globalCache.conn) {
    return globalCache.conn;
  }

  // If there is no existing connection promise, create one and save it.
  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(MONGODB_URI, {
        // Use the new URL parser and unified topology engine.
        // These options are safe defaults for modern MongoDB deployments.
        dbName: process.env.MONGODB_DB, // optional: allows overriding the DB name
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  const mongooseInstance = await globalCache.promise;

  // Cache and return the underlying connection.
  globalCache.conn = mongooseInstance.connection;

  return globalCache.conn;
}

export default connectToDatabase;
