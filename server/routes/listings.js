import { Router } from 'express';
import mongoose from 'mongoose';
import { Listing } from '../models.js';
import { SEED_LISTINGS } from '../data.js';
import { requireAuth, requireRole, validateObjectId } from '../middleware/auth.js';
import { escapeRegex } from '../middleware/security.js';
import { validate, createListingSchema, updateListingSchema } from '../validators.js';
import { cacheGet, cacheSet, invalidateCachePrefix } from '../services/cache.js';
import { broadcastEvent } from '../services/realtime.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const {
      query = '',
      neighborhood = '',
      status = '',
      propertyType = '',
      minPrice = 0,
      maxPrice = 500000000,
      beds = '',
      baths = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const minP = Math.max(0, Number(minPrice) || 0);
    const maxP = Math.min(500000000, Number(maxPrice) || 500000000);
    const minBeds = beds && beds !== 'Any' ? Math.max(0, parseInt(beds, 10) || 0) : 0;
    const minBaths = baths && baths !== 'Any' ? Math.max(0, parseFloat(baths) || 0) : 0;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

    const filter = {
      isPublished: true,
      price: { $gte: minP, $lte: maxP },
    };

    if (query) {
      const safeRegex = new RegExp(escapeRegex(String(query).slice(0, 100)), 'i');
      filter.$or = [
        { address: safeRegex },
        { title: safeRegex },
        { neighborhood: safeRegex },
        { agentName: safeRegex },
        { agentEmail: safeRegex },
      ];
    }
    if (neighborhood && neighborhood !== 'All') filter.neighborhood = String(neighborhood);
    if (status) filter.status = String(status);
    if (propertyType) filter.propertyType = String(propertyType);
    if (minBeds > 0) filter.beds = { $gte: minBeds };
    if (minBaths > 0) filter.baths = { $gte: minBaths };

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };

    const cacheKey = `listings:${JSON.stringify(req.query)}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
      return res.json(cached);
    }

    if (mongoose.connection.readyState !== 1) {
      const q = String(query || '').toLowerCase();
      let items = SEED_LISTINGS.filter((item) => {
        if (item.price < minP || item.price > maxP) return false;
        if (neighborhood && neighborhood !== 'All' && item.neighborhood !== String(neighborhood)) return false;
        if (status && item.status !== String(status)) return false;
        if (propertyType && item.propertyType !== String(propertyType)) return false;
        if (minBeds > 0 && (item.beds || 0) < minBeds) return false;
        if (minBaths > 0 && (item.baths || 0) < minBaths) return false;
        if (q) {
          const hay = `${item.title} ${item.address} ${item.neighborhood} ${item.agentName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (sort === 'price_asc') items = [...items].sort((a, b) => a.price - b.price);
      if (sort === 'price_desc') items = [...items].sort((a, b) => b.price - a.price);
      if (sort === 'oldest') items = [...items].reverse();
      const total = items.length;
      const results = items.slice((pageNum - 1) * limitNum, pageNum * limitNum);
      res.set('X-Data-Source', 'fallback');
      return res.json({
        total,
        page: pageNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
        results,
      });
    }

    const [total, results] = await Promise.all([
      Listing.countDocuments(filter),
      Listing.find(filter)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    const payload = {
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      results,
    };
    cacheSet(cacheKey, payload, 60_000);
    res.set('X-Cache', 'MISS');
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', validateObjectId('id'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).lean();
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found.' });
    }
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    return res.json(listing);
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  requireAuth,
  requireRole('agent', 'admin'),
  validate(createListingSchema),
  async (req, res, next) => {
    try {
      const listing = await Listing.create({
        ...req.body,
        agentName: req.body.agentName || req.user.name,
        agentEmail: req.body.agentEmail || req.user.email,
        createdBy: req.user._id,
      });
      invalidateCachePrefix('listings:');
      broadcastEvent('listing:created', { listingId: listing._id, title: listing.title });
      return res.status(201).json(listing);
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  '/:id',
  requireAuth,
  requireRole('agent', 'admin'),
  validateObjectId('id'),
  validate(updateListingSchema),
  async (req, res, next) => {
    try {
      const listing = await Listing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      const isOwner =
        (listing.createdBy && listing.createdBy.toString() === req.user._id.toString()) ||
        listing.agentEmail === req.user.email;
      if (req.user.role !== 'admin' && !isOwner) {
        return res.status(403).json({ error: 'You can only update your own listings.' });
      }

      Object.assign(listing, req.body);
      await listing.save();
      invalidateCachePrefix('listings:');
      broadcastEvent('listing:updated', { listingId: listing._id, title: listing.title });
      return res.json(listing);
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('agent', 'admin'),
  validateObjectId('id'),
  async (req, res, next) => {
    try {
      const listing = await Listing.findById(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      const isOwner =
        (listing.createdBy && listing.createdBy.toString() === req.user._id.toString()) ||
        listing.agentEmail === req.user.email;
      if (req.user.role !== 'admin' && !isOwner) {
        return res.status(403).json({ error: 'You can only delete your own listings.' });
      }

      await listing.deleteOne();
      invalidateCachePrefix('listings:');
      return res.json({ message: 'Listing deleted successfully.' });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
