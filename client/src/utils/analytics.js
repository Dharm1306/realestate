import { apiFetch } from './api';

function getSessionId() {
  if (typeof window === 'undefined') return '';
  let id = sessionStorage.getItem('find_session_id');
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem('find_session_id', id);
  }
  return id;
}

export function trackEvent(event, { path, listingId = '', metadata = {} } = {}) {
  if (typeof window === 'undefined') return;
  const activePath = path || window.location.pathname;

  if (typeof window.gtag === 'function') {
    window.gtag('event', event, { page_path: activePath, ...metadata });
  }

  apiFetch('/api/analytics/events', {
    method: 'POST',
    body: JSON.stringify({
      event,
      path: activePath,
      listingId,
      sessionId: getSessionId(),
      metadata,
    }),
  }).catch(() => {});
}
