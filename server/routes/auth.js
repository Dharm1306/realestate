import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Listing } from '../models.js';
import {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  validateObjectId,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { validate, registerSchema, loginSchema } from '../validators.js';
import { sendWelcomeEmail } from '../services/emailService.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      phone,
      role,
      lastLoginAt: new Date(),
    });

    const token = signToken(user);
    setAuthCookie(res, token);
    sendWelcomeEmail({ name: user.name, email: user.email }).catch(() => {});

    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedListings');
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/saved-listings/:listingId',
  requireAuth,
  validateObjectId('listingId'),
  async (req, res, next) => {
    try {
      const { listingId } = req.params;
      const listing = await Listing.findById(listingId);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      const idx = req.user.savedListings.findIndex((id) => id.toString() === listingId);
      let saved;
      if (idx >= 0) {
        req.user.savedListings.splice(idx, 1);
        saved = false;
      } else {
        req.user.savedListings.push(listing._id);
        saved = true;
      }

      await req.user.save();
      return res.json({ saved, savedListings: req.user.savedListings });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
