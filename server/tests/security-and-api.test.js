import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../index.js';

let server;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-unit-tests';
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Security Headers & CORS', () => {
  it('sets Helmet CSP, X-Request-Id, and hides X-Powered-By', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.ok(res.headers.get('content-security-policy'), 'CSP header should be set');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(res.headers.get('x-request-id'), 'X-Request-Id header should be set');
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  it('blocks disallowed CORS origins with 403', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil-attacker.example.com' },
    });
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.error, 'Origin not allowed.');
  });
});

describe('CSRF Double-Submit Protection', () => {
  it('issues a CSRF token cookie and rejects mismatched/missing header', async () => {
    const tokenRes = await fetch(`${baseUrl}/api/csrf-token`);
    assert.equal(tokenRes.status, 200);
    const { csrfToken } = await tokenRes.json();
    assert.match(csrfToken, /^[a-f0-9]{64}$/);

    const cookieHeader = `csrf_token=${csrfToken}`;

    // Missing x-csrf-token header should be rejected with 403
    const blockedRes = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(blockedRes.status, 403);

    // Matching x-csrf-token header passes CSRF check and reaches Zod validation (400)
    const allowedRes = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(allowedRes.status, 400);
  });
});

describe('Input Validation, Sanitization & Auth Guards', () => {
  it('enforces password complexity on registration', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'weakpassword',
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /uppercase|lowercase|number/i);
  });

  it('requires authentication on /api/auth/me and listing creation', async () => {
    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const createRes = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Unauthorized' }),
    });
    assert.equal(createRes.status, 401);
  });

  it('validates ObjectId format on /api/listings/:id', async () => {
    const res = await fetch(`${baseUrl}/api/listings/not-a-valid-object-id`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /Invalid id format/i);
  });

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, 'API endpoint not found.');
  });
});
