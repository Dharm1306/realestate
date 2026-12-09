const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function getCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

let csrfPromise = null;

export async function ensureCsrfToken() {
  const existing = getCookie('csrf_token');
  if (existing) return existing;

  if (!csrfPromise) {
    csrfPromise = fetch('/api/csrf-token', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => data.csrfToken || getCookie('csrf_token'))
      .catch(() => '')
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

export async function parseJsonSafe(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: res.ok ? 'Invalid server response' : `Server error (${res.status})` };
  }
}

export async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  if (!SAFE_METHODS.has(method)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken && !headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', csrfToken);
    }
    if (options.body && !headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'include',
      signal: options.signal || controller.signal,
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}
