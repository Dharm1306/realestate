import { Router } from 'express';
import mongoose from 'mongoose';
import { AnalyticsEvent } from '../models.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { validate, analyticsEventSchema } from '../validators.js';

const router = Router();

router.post('/events', optionalAuth, validate(analyticsEventSchema), async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(202).json({ recorded: false, queued: true });
    }
    await AnalyticsEvent.create({
      ...req.body,
      userId: req.user?._id,
    });
    return res.status(202).json({ recorded: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/summary', requireAuth, requireRole('agent', 'admin'), async (_req, res, next) => {
  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const breakdown = await AnalyticsEvent.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ windowDays: 30, breakdown });
  } catch (err) {
    next(err);
  }
});

export default router;
