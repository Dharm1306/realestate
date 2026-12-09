import { Router } from 'express';
import { Payment } from '../models.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { leadLimiter } from '../middleware/security.js';
import { validate, paymentIntentSchema } from '../validators.js';
import { createPaymentIntent } from '../services/paymentService.js';
import { sendPaymentReceiptEmail } from '../services/emailService.js';
import { broadcastEvent } from '../services/realtime.js';

const router = Router();

router.post(
  '/create-intent',
  leadLimiter,
  optionalAuth,
  validate(paymentIntentSchema),
  async (req, res, next) => {
    try {
      const { name, email, amount, method, reference, listingId } = req.body;
      const baseAmount = Number(amount);
      const feeAmount = method === 'card' ? Number((baseAmount * 0.04).toFixed(2)) : 0;
      const totalAmount = Number((baseAmount + feeAmount).toFixed(2));
      const amountCents = Math.round(totalAmount * 100);

      const intent = await createPaymentIntent({
        amountCents,
        email,
        metadata: { name, method, reference, listingId },
      });

      const payment = await Payment.create({
        userId: req.user?._id,
        listingId,
        name,
        email,
        reference,
        method,
        baseAmount,
        feeAmount,
        totalAmount,
        provider: intent.provider,
        providerIntentId: intent.intentId,
        status: intent.status,
      });

      sendPaymentReceiptEmail({
        name,
        email,
        totalAmount,
        reference,
        intentId: intent.intentId,
      }).catch(() => {});

      broadcastEvent(
        'payment:updated',
        { paymentId: payment._id, status: payment.status, totalAmount },
        { roles: ['agent', 'admin'] }
      );

      return res.status(201).json({
        payment,
        clientSecret: intent.clientSecret,
        provider: intent.provider,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'admin' || req.user.role === 'agent' ? {} : { userId: req.user._id };
    const payments = await Payment.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ payments });
  } catch (err) {
    next(err);
  }
});

export default router;
