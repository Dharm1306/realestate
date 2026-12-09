import { useEffect, useState } from 'react';
import { apiUrl } from './api';

export function useRealtime(onEvent) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (typeof EventSource === 'undefined') return undefined;
    const source = new EventSource(apiUrl('/api/realtime/events'), { withCredentials: true });

    const handleOpen = () => setConnected(true);
    const handleError = () => setConnected(false);

    source.addEventListener('connected', handleOpen);
    source.addEventListener('listing:created', (e) => onEvent?.('listing:created', JSON.parse(e.data)));
    source.addEventListener('listing:updated', (e) => onEvent?.('listing:updated', JSON.parse(e.data)));
    source.addEventListener('inquiry:created', (e) => onEvent?.('inquiry:created', JSON.parse(e.data)));
    source.addEventListener('payment:updated', (e) => onEvent?.('payment:updated', JSON.parse(e.data)));
    source.onerror = handleError;

    return () => {
      source.close();
      setConnected(false);
    };
  }, [onEvent]);

  return { connected };
}
