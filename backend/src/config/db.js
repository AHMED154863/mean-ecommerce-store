import mongoose from 'mongoose';

// Reuse one connection across invocations. Serverless hosts (Vercel) keep the
// process warm between requests, so a cached connection avoids reconnecting.
const globalCache = globalThis;
if (!globalCache.__mongooseCache) {
  globalCache.__mongooseCache = { conn: null, promise: null };
}
const cache = globalCache.__mongooseCache;

export async function connectDb() {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        bufferCommands: false,
      })
      .then((m) => m.connection);
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

export async function disconnectDb() {
  if (cache.conn) {
    await mongoose.disconnect();
    cache.conn = null;
    cache.promise = null;
  }
}
