import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import departmentRoutes from './routes/department.routes.js';
import designationRoutes from './routes/designation.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { notFoundHandler, errorHandler, ApiError } from './middlewares/error.middleware.js';
import { getCookieName } from './utils/generateToken.js';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const parseAllowedOrigins = () => {
  const raw = process.env.CORS_ORIGIN || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const createApp = () => {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new ApiError(403, 'Origin not allowed by CORS policy'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // CSRF defense for cookie-authenticated state-changing requests
  app.use((req, _res, next) => {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) return next();

    const hasAuthCookie = Boolean(req.cookies?.[getCookieName()]);
    if (!hasAuthCookie) return next();

    const origin = req.headers.origin;
    if (origin && !allowedOrigins.includes(origin)) {
      return next(new ApiError(403, 'Invalid request origin'));
    }

    const requestedWith = req.headers['x-requested-with'];
    if (origin && requestedWith !== 'XMLHttpRequest') {
      return next(new ApiError(403, 'Missing CSRF verification header'));
    }

    return next();
  });

  // Local dev fallback static directory for uploaded profile photos
  app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Wait for a shared connection before dispatching any database-backed route.
  let dbPromise;
  app.use('/api', async (_req, _res, next) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        dbPromise ??= connectDatabase().finally(() => {
          dbPromise = undefined;
        });
        await dbPromise;
      }
      return next();
    } catch (error) {
      console.error('MongoDB connection failed:', error.name, error.code);
      return next(new ApiError(503, 'Database connection failed'));
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/employees', employeeRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/designations', designationRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp();
