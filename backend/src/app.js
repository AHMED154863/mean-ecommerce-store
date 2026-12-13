import express from 'express';
import cors from 'cors';
import { connectDb } from './config/db.js';
import { authRouter } from './routes/auth.js';
import { categoryRouter } from './routes/category.js';
import { brandRouter } from './routes/brand.js';
import { productRouter } from './routes/product.js';
import { customerRouter } from './routes/customer.js';
import { adminRouter } from './routes/admin.js';
import { errorHandler, notFound } from './middleware/error.js';

export const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  }),
);
app.use(express.json({ limit: '1mb' }));

// One connection per process, opened on the first request. Works the same on a
// long-running server and on a serverless host that reuses warm instances.
app.use(async (_req, _res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
});

app.use('/api', authRouter);
app.use('/api/category', categoryRouter);
app.use('/api/brand', brandRouter);
app.use('/api/product', productRouter);
app.use('/api/customer', customerRouter);
app.use('/api/admin', adminRouter);

app.use(notFound);
app.use(errorHandler);
