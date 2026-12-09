import crypto from 'node:crypto';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export function createHelmetMiddleware() {
  const isProd = process.env.NODE_ENV === 'production';
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.tile.openstreetmap.org', 'https:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  });
}

export function createCorsMiddleware() {
  const allowed = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return cors({
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-Id'],
  });
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripUnsafeKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || UNSAFE_KEYS.has(key)) continue;
      clean[key] = stripUnsafeKeys(val);
    }
    return clean;
  }
  return value;
}

function normalizeQueryParams(query) {
  const normalized = {};
  for (const [key, val] of Object.entries(query)) {
    if (Array.isArray(val)) {
      normalized[key] = val[val.length - 1];
    } else {
      normalized[key] = val;
    }
  }
  return normalized;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = normalizeQueryParams(stripUnsafeKeys(req.query));
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripUnsafeKeys(req.params);
  }
  next();
}

export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function issueCsrfToken(req, res) {
  const existing = req.cookies?.csrf_token;
  const token =
    typeof existing === 'string' && /^[a-f0-9]{64}$/.test(existing)
      ? existing
      : crypto.randomBytes(32).toString('hex');

  const isProd = process.env.NODE_ENV === 'production';
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  res.cookie('csrf_token', token, {
    httpOnly: false,
    sameSite,
    secure: isProd || sameSite === 'none',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });
  return res.json({ csrfToken: token });
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const hasCookieSession = Boolean(req.cookies?.token);
  const hasCsrfCookie = Boolean(req.cookies?.csrf_token);

  // Enforce double-submit CSRF check whenever cookie-based auth or CSRF cookie is active
  if (!hasCookieSession && !hasCsrfCookie) {
    return next();
  }

  const cookieToken = req.cookies?.csrf_token;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken.length !== headerToken.length) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }

  const a = Buffer.from(cookieToken, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (!crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }

  return next();
}

export function requestIdMiddleware(req, res, next) {
  const id = req.get('x-request-id') || crypto.randomUUID();
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' },
});

export const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions, please try again later.' },
});
