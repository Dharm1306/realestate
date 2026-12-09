import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { seedDatabaseIfEmpty } from './seed.js';
import {
  createHelmetMiddleware,
  createCorsMiddleware,
  sanitizeRequest,
  requestIdMiddleware,
  issueCsrfToken,
  requireCsrf,
  apiLimiter,
} from './middleware/security.js';
import { requestLogger, getMetrics } from './middleware/logger.js';
import { optionalAuth, requireAuth, requireRole } from './middleware/auth.js';
import { getCacheStats } from './services/cache.js';
import { addSseClient, getRealtimeStats } from './services/realtime.js';
import authRoutes from './routes/auth.js';
import listingsRoutes from './routes/listings.js';
import contentRoutes from './routes/content.js';
import leadsRoutes from './routes/leads.js';
import mediaRoutes from './routes/media.js';
import paymentsRoutes from './routes/payments.js';
import webhooksRoutes from './routes/webhooks.js';
import integrationsRoutes from './routes/integrations.js';
import analyticsRoutes from './routes/analytics.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(requestIdMiddleware);
  app.use(requestLogger);
  app.use(createHelmetMiddleware());
  app.use(createCorsMiddleware());
  app.use(cookieParser());

  // Serve locally uploaded media in dev/fallback mode
  app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

  // Webhooks use raw payload + HMAC signature verification (bypass JSON parser & browser CSRF)
  app.use('/api/webhooks', webhooksRoutes);

  app.use(express.json({ limit: '100kb' }));
  app.use(sanitizeRequest);
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    const isConnected = mongoose.connection.readyState === 1;
    res.status(isConnected ? 200 : 503).json({
      status: isConnected ? 'ok' : 'degraded',
      database: isConnected ? 'mongodb' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/metrics', requireAuth, requireRole('admin', 'agent'), (_req, res) => {
    res.json({
      uptimeSeconds: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      requests: getMetrics(),
      cache: getCacheStats(),
      realtime: getRealtimeStats(),
    });
  });

  app.get('/api/realtime/events', optionalAuth, (req, res) => {
    addSseClient(req, res, req.user);
  });

  app.get('/api/csrf-token', issueCsrfToken);
  app.use('/api', requireCsrf);

  app.use('/api/auth', authRoutes);
  app.use('/api/listings', listingsRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/integrations', integrationsRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api', contentRoutes);
  app.use('/api', leadsRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err, req, res, _next) => {
    if (err.message === 'Not allowed by CORS policy') {
      return res.status(403).json({ error: 'Origin not allowed.' });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON payload.' });
    }
    const status = err.statusCode || err.status || 500;
    const message = status >= 500 ? 'Internal server error.' : err.message;
    if (status >= 500) {
      console.error(`[Server Error][${req.requestId || 'unknown'}]`, err);
    }
    return res.status(status).json({ error: message, requestId: req.requestId });
  });

  return app;
}

export async function startServer() {
  dns.setServers(['8.8.8.8', '8.8.4.4']);

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in server/.env');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required in server/.env');
  }

  const PORT = process.env.PORT || 5000;
  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`FIND Real Estate server running on http://localhost:${PORT}`);
  });

  const connectMongo = async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
        minPoolSize: 2,
      });
      console.log('Connected to MongoDB Atlas');

      const seeded = await seedDatabaseIfEmpty();
      if (Object.keys(seeded).length > 0) {
        console.log('Seeded empty MongoDB Atlas collections:', seeded);
      }
    } catch (err) {
      console.warn(
        `[MongoDB] Connection unavailable (${err.message}). Running with read-only fallback data; retrying in 15s...`
      );
      setTimeout(connectMongo, 15_000).unref();
    }
  };

  connectMongo();

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close();
          console.log('MongoDB connection closed.');
        }
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return { app, server };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}
