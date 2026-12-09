import crypto from 'node:crypto';

const clients = new Map();

export function addSseClient(req, res, user = null) {
  const clientId = crypto.randomUUID();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  res.write(`event: connected\ndata: ${JSON.stringify({ clientId, timestamp: new Date().toISOString() })}\n\n`);

  const heartbeat = setInterval(() => {
    res.write(`: heartbeat\n\n`);
  }, 30_000);

  clients.set(clientId, { res, role: user?.role || 'guest' });

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(clientId);
  });
}

export function broadcastEvent(eventName, payload, { roles = null } = {}) {
  const data = JSON.stringify({ ...payload, timestamp: new Date().toISOString() });
  for (const [, client] of clients.entries()) {
    if (roles && !roles.includes(client.role)) continue;
    client.res.write(`event: ${eventName}\ndata: ${data}\n\n`);
  }
}

export function getRealtimeStats() {
  return { connectedClients: clients.size };
}
