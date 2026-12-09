import express, { Router } from 'express';
import { Payment, WebhookEvent } from '../models.js';
import { verifyStripeSignature, verifyHmacSignature } from '../services/paymentService.js';
import { broadcastEvent } from '../services/realtime.js';
import { invalidateCachePrefix } from '../services/cache.js';

const router = Router();

router.post(
  '/stripe',
  express.raw({ type: 'application/json', limit: '256kb' }),
  async (req, res, next) => {
    try {
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
      const secret = process.env.STRIPE_WEBHOOK_SECRET;

      if (secret) {
        const sig = req.get('stripe-signature');
        if (!verifyStripeSignature(rawBody, sig, secret)) {
          return res.status(401).json({ error: 'Invalid Stripe webhook signature.' });
        }
      } else if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({ error: 'Stripe webhook secret is not configured.' });
      }

      const event = JSON.parse(rawBody);
      if (!event?.id || !event?.type) {
        return res.status(400).json({ error: 'Malformed webhook event.' });
      }

      const existing = await WebhookEvent.findOne({ eventId: event.id }).lean();
      if (existing) {
        return res.json({ received: true, duplicate: true });
      }

      await WebhookEvent.create({
        provider: 'stripe',
        eventId: event.id,
        eventType: event.type,
      });

      const intentId = event.data?.object?.id;
      if (intentId) {
        let newStatus = null;
        if (event.type === 'payment_intent.succeeded') newStatus = 'succeeded';
        if (event.type === 'payment_intent.payment_failed') newStatus = 'failed';
        if (event.type === 'charge.refunded') newStatus = 'refunded';

        if (newStatus) {
          const updated = await Payment.findOneAndUpdate(
            { providerIntentId: intentId },
            { status: newStatus },
            { new: true }
          );
          if (updated) {
            broadcastEvent(
              'payment:updated',
              { paymentId: updated._id, status: updated.status },
              { roles: ['agent', 'admin'] }
            );
          }
        }
      }

      return res.json({ received: true });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/mls',
  express.raw({ type: 'application/json', limit: '512kb' }),
  async (req, res, next) => {
    try {
      const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
      const secret = process.env.MLS_WEBHOOK_SECRET;

      if (secret) {
        const sig = req.get('x-webhook-signature');
        if (!verifyHmacSignature(rawBody, sig, secret)) {
          return res.status(401).json({ error: 'Invalid MLS webhook signature.' });
        }
      } else if (process.env.NODE_ENV === 'production') {
        return res.status(503).json({ error: 'MLS webhook secret is not configured.' });
      }

      const event = JSON.parse(rawBody);
      if (!event?.eventId || !event?.type) {
        return res.status(400).json({ error: 'Invalid MLS webhook payload.' });
      }

      const existing = await WebhookEvent.findOne({ eventId: event.eventId }).lean();
      if (existing) {
        return res.json({ received: true, duplicate: true });
      }

      await WebhookEvent.create({
        provider: 'mls',
        eventId: event.eventId,
        eventType: event.type,
      });

      invalidateCachePrefix('listings:');
      broadcastEvent('mls:sync', { type: event.type });

      return res.json({ received: true });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
