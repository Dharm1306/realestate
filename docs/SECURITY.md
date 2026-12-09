# Security Architecture & OWASP Top 10 Controls

## 1. Transport & HTTP Security Headers
- **Helmet (`createHelmetMiddleware`)**: Enforces Content-Security-Policy (CSP), `X-Frame-Options: DENY` (`frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and HSTS (`max-age=31536000; includeSubDomains; preload`) in production.
- **CORS (`createCorsMiddleware`)**: Strict origin allowlist via `CLIENT_ORIGIN` with `credentials: true`.

## 2. Injection & Prototype Pollution Prevention
- **Request Sanitization (`sanitizeRequest`)**: Recursively strips keys starting with `$`, containing `.`, or matching `__proto__`, `constructor`, and `prototype` from `req.body`, `req.query`, and `req.params`.
- **HTTP Parameter Pollution (HPP)**: Normalizes array query parameters to single string values.
- **Regex Escaping (`escapeRegex`)**: Escapes user search strings before constructing `RegExp` queries.
- **Schema Validation (`zod`)**: All request bodies are strictly validated with Zod (`server/validators.js`) before reaching route handlers.

## 3. Authentication & Session Security
- **Password Hashing**: `bcryptjs` with cost factor 12. Strong password policy enforced on registration (minimum 8 characters, uppercase, lowercase, and numeric digit).
- **HttpOnly JWT Cookies**: Authentication tokens are stored in `httpOnly`, `sameSite: 'lax'`, `secure` (in production) cookies rather than `localStorage`, preventing token theft via XSS.
- **Role-Based Access Control (RBAC)**: `requireAuth` and `requireRole('agent', 'admin')` enforce authorization and ownership checks on listing mutations and inquiry management.

## 4. CSRF Protection
- **Double-Submit Cookie Pattern**: `GET /api/csrf-token` issues a 256-bit random `csrf_token` cookie; `requireCsrf` verifies the `X-CSRF-Token` header against the cookie using `crypto.timingSafeEqual` on all mutating (`POST`, `PUT`, `PATCH`, `DELETE`) requests.

## 5. Rate Limiting & Error Handling
- `apiLimiter`: 300 requests / 15 min per IP on `/api`.
- `authLimiter`: 15 failed attempts / 15 min per IP on `/api/auth/login` and `/api/auth/register`.
- `leadLimiter`: 40 submissions / 15 min per IP on `/api/inquiries` and `/api/newsletter`.
- **Safe Error Responses**: Internal stack traces are logged server-side with `X-Request-Id` correlation and never exposed to clients.
