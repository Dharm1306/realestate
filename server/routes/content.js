import { Router } from 'express';
import mongoose from 'mongoose';
import { Agent, BlogPost, Neighborhood, Testimonial } from '../models.js';
import {
  SITE_CONTENT,
  TESTIMONIALS,
  BLOG_POSTS,
  NEIGHBORHOODS,
  SEED_AGENTS,
  SEED_NEIGHBORHOOD_DETAILS,
} from '../data.js';
import { validateObjectId } from '../middleware/auth.js';

const router = Router();

router.get('/testimonials', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(TESTIMONIALS);
    }
    const items = await Testimonial.find().sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json(
      items.map((t) => ({
        id: t._id,
        quote: t.quote,
        author: t.author,
        agent: t.agent,
        rating: t.rating,
        image: t.image,
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.get('/posts', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(BLOG_POSTS);
    }
    const posts = await BlogPost.find({ published: true }).sort({ date: -1 }).lean();
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json(
      posts.map((p) => ({
        id: p._id,
        date: p.date,
        slug: `/about`,
        postSlug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        image: p.image,
        category: p.category,
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.get('/posts/:slug', async (req, res, next) => {
  try {
    const post = await BlogPost.findOne({ slug: String(req.params.slug), published: true });
    if (!post) {
      return res.status(404).json({ error: 'Blog post not found.' });
    }
    return res.json(post);
  } catch (err) {
    return next(err);
  }
});

router.get('/neighborhoods', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(NEIGHBORHOODS);
    }
    const docs = await Neighborhood.find().sort({ region: 1, name: 1 }).lean();
    const grouped = {};
    for (const doc of docs) {
      if (!grouped[doc.region]) grouped[doc.region] = [];
      grouped[doc.region].push(doc.name);
    }
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json(grouped);
  } catch (err) {
    next(err);
  }
});

router.get('/neighborhoods/details', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(
        req.query.region
          ? SEED_NEIGHBORHOOD_DETAILS.filter((n) => n.region === String(req.query.region))
          : SEED_NEIGHBORHOOD_DETAILS
      );
    }
    const filter = req.query.region ? { region: String(req.query.region) } : {};
    const docs = await Neighborhood.find(filter).sort({ region: 1, name: 1 });
    res.json(docs);
  } catch (err) {
    next(err);
  }
});

router.get('/agents', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const list = req.query.market
        ? SEED_AGENTS.filter((a) => a.markets?.includes(String(req.query.market)))
        : SEED_AGENTS;
      return res.json(list);
    }
    const filter = req.query.market ? { markets: String(req.query.market) } : {};
    const agents = await Agent.find(filter).sort({ featured: -1, transactionsCount: -1 }).lean();
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json(agents);
  } catch (err) {
    next(err);
  }
});

router.get('/agents/:id', validateObjectId('id'), async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found.' });
    }
    return res.json(agent);
  } catch (err) {
    return next(err);
  }
});

router.get('/site-content', (_req, res) => {
  res.json(SITE_CONTENT);
});

export default router;
