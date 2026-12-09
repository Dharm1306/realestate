import { Router } from 'express';
import { cacheGet, cacheSet } from '../services/cache.js';

const router = Router();

router.get('/geocode', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 120);
    if (q.length < 2) {
      return res.status(400).json({ error: 'Query parameter q must be at least 2 characters.' });
    }

    const cacheKey = `geocode:${q.toLowerCase()}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`;
    const upstream = await fetch(url, {
      headers: { 'User-Agent': 'FINDRealEstate/1.0 (hello@findrealestate.com)' },
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Geocoding service unavailable.' });
    }

    const raw = await upstream.json();
    const results = (Array.isArray(raw) ? raw : []).map((item) => ({
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
      type: item.type,
    }));

    const payload = { query: q, results };
    cacheSet(cacheKey, payload, 15 * 60 * 1000);
    res.set('X-Cache', 'MISS');
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.get('/mortgage-rates', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.json({
    updatedAt: new Date().toISOString(),
    rates: [
      { termYears: 30, type: 'Fixed', apr: 6.45 },
      { termYears: 15, type: 'Fixed', apr: 5.85 },
      { termYears: 5, type: '5/1 ARM', apr: 5.95 },
    ],
  });
});

export default router;
