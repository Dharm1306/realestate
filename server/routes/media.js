import express, { Router } from 'express';
import { MediaAsset, Listing } from '../models.js';
import { requireAuth, requireRole, validateObjectId } from '../middleware/auth.js';
import { uploadMediaBuffer } from '../services/cloudStorage.js';

const router = Router();

router.post(
  '/upload',
  requireAuth,
  requireRole('agent', 'admin'),
  express.raw({ type: ['image/*', 'video/*'], limit: '50mb' }),
  async (req, res, next) => {
    try {
      const mimeType = (req.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const originalName = req.get('x-file-name') || 'upload';
      const listingId = req.get('x-listing-id') || undefined;

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ error: 'Empty or invalid media payload.' });
      }

      const uploaded = await uploadMediaBuffer({
        buffer: req.body,
        mimeType,
        originalName,
      });

      const asset = await MediaAsset.create({
        ...uploaded,
        mimeType,
        originalName,
        listingId,
        uploadedBy: req.user._id,
      });

      if (listingId) {
        const updateOp =
          uploaded.resourceType === 'video'
            ? { $push: { videos: uploaded.url } }
            : { $push: { images: uploaded.url } };
        await Listing.findByIdAndUpdate(listingId, updateOp);
      }

      return res.status(201).json({ asset });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/', requireAuth, requireRole('agent', 'admin'), async (_req, res, next) => {
  try {
    const assets = await MediaAsset.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ assets });
  } catch (err) {
    next(err);
  }
});

router.delete(
  '/:id',
  requireAuth,
  requireRole('agent', 'admin'),
  validateObjectId('id'),
  async (req, res, next) => {
    try {
      const asset = await MediaAsset.findById(req.params.id);
      if (!asset) {
        return res.status(404).json({ error: 'Media asset not found.' });
      }
      if (
        req.user.role !== 'admin' &&
        asset.uploadedBy?.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ error: 'You can only delete your own uploads.' });
      }
      await asset.deleteOne();
      return res.json({ message: 'Media asset deleted.' });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
