const metrics = {
  totalRequests: 0,
  errorCount: 0,
  totalDurationMs: 0,
  statusCounts: {},
};

export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    metrics.totalRequests += 1;
    metrics.totalDurationMs += durationMs;
    const statusBucket = `${Math.floor(res.statusCode / 100)}xx`;
    metrics.statusCounts[statusBucket] = (metrics.statusCounts[statusBucket] || 0) + 1;
    if (res.statusCode >= 500) {
      metrics.errorCount += 1;
    }

    if (process.env.NODE_ENV !== 'test') {
      const logEntry = {
        level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
        timestamp: new Date().toISOString(),
      };
      console.log(JSON.stringify(logEntry));
    }
  });
  next();
}

export function getMetrics() {
  return {
    totalRequests: metrics.totalRequests,
    errorCount: metrics.errorCount,
    avgLatencyMs:
      metrics.totalRequests > 0
        ? Number((metrics.totalDurationMs / metrics.totalRequests).toFixed(2))
        : 0,
    statusCounts: metrics.statusCounts,
  };
}
