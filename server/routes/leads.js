import { Router } from 'express';
import { Inquiry, Newsletter } from '../models.js';
import { optionalAuth, requireAuth, requireRole, validateObjectId } from '../middleware/auth.js';
import { leadLimiter } from '../middleware/security.js';
import {
  validate,
  inquirySchema,
  inquiryStatusSchema,
  newsletterSchema,
} from '../validators.js';
import { sendInquiryConfirmationEmail } from '../services/emailService.js';
import { broadcastEvent } from '../services/realtime.js';

const router = Router();

router.post('/newsletter', leadLimiter, validate(newsletterSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    await Newsletter.findOneAndUpdate(
      { email },
      { email, status: 'active' },
      { upsert: true, new: true }
    );
    return res.json({ message: 'Subscribed successfully!' });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/inquiries',
  leadLimiter,
  optionalAuth,
  validate(inquirySchema),
  async (req, res, next) => {
    try {
      const { listingId, name, email, phone, message, type } = req.body;
      const inquiry = await Inquiry.create({
        listingId,
        userId: req.user?._id,
        name,
        email,
        phone,
        message,
        type,
      });
      sendInquiryConfirmationEmail({ name, email, type }).catch(() => {});
      broadcastEvent(
        'inquiry:created',
        { inquiryId: inquiry._id, type, name },
        { roles: ['agent', 'admin'] }
      );
      return res.status(201).json({
        message: 'Inquiry received. A FIND agent will reach out shortly.',
        inquiry,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  '/inquiries',
  requireAuth,
  requireRole('agent', 'admin'),
  async (req, res, next) => {
    try {
      const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
      const filter = {};
      if (req.query.status) filter.status = String(req.query.status);
      if (req.query.type) filter.type = String(req.query.type);

      const [total, results] = await Promise.all([
        Inquiry.countDocuments(filter),
        Inquiry.find(filter)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum),
      ]);

      return res.json({
        total,
        page: pageNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
        results,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  '/inquiries/:id',
  requireAuth,
  requireRole('agent', 'admin'),
  validateObjectId('id'),
  validate(inquiryStatusSchema),
  async (req, res, next) => {
    try {
      const inquiry = await Inquiry.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!inquiry) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      return res.json(inquiry);
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
