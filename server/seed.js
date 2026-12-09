import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dns from 'node:dns';
import { pathToFileURL } from 'node:url';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import {
  Listing,
  Agent,
  Testimonial,
  BlogPost,
  Neighborhood,
  User,
} from './models.js';
import {
  SEED_LISTINGS,
  SEED_AGENTS,
  TESTIMONIALS,
  BLOG_POSTS,
  SEED_NEIGHBORHOOD_DETAILS,
} from './data.js';

dotenv.config();

export async function seedDatabaseIfEmpty() {
  const results = {};

  if ((await Listing.countDocuments()) === 0) {
    const docs = SEED_LISTINGS.map(({ _id, ...rest }) => rest);
    await Listing.insertMany(docs);
    results.listings = docs.length;
  }

  if ((await Agent.countDocuments()) === 0) {
    await Agent.insertMany(SEED_AGENTS);
    results.agents = SEED_AGENTS.length;
  }

  if ((await Testimonial.countDocuments()) === 0) {
    const docs = TESTIMONIALS.map(({ id, ...rest }, idx) => ({ ...rest, order: idx + 1 }));
    await Testimonial.insertMany(docs);
    results.testimonials = docs.length;
  }

  if ((await BlogPost.countDocuments()) === 0) {
    const docs = BLOG_POSTS.map(({ id, title, ...rest }) => {
      const slugBase = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);
      return {
        ...rest,
        title,
        slug: `${slugBase}-${id}`,
        published: true,
      };
    });
    await BlogPost.insertMany(docs);
    results.blogPosts = docs.length;
  }

  if ((await Neighborhood.countDocuments()) === 0) {
    await Neighborhood.insertMany(SEED_NEIGHBORHOOD_DETAILS);
    results.neighborhoods = SEED_NEIGHBORHOOD_DETAILS.length;
  }

  if ((await User.countDocuments()) === 0) {
    const defaultPasswordHash = await bcrypt.hash('FindDemo!2026', 12);
    const demoUsers = [
      {
        name: 'FIND Admin',
        email: 'admin@findrealestate.com',
        passwordHash: defaultPasswordHash,
        phone: '+1 212 994 9965',
        role: 'admin',
      },
      {
        name: 'Elena Vance',
        email: 'elena@findrealestate.com',
        passwordHash: defaultPasswordHash,
        phone: '+1 212 994 9961',
        role: 'agent',
      },
      {
        name: 'Alex Buyer',
        email: 'client@findrealestate.com',
        passwordHash: defaultPasswordHash,
        phone: '+1 212 555 0100',
        role: 'client',
      },
    ];
    await User.insertMany(demoUsers);
    results.users = demoUsers.length;
  }

  return results;
}

async function runCliSeed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in server/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([
    Listing.deleteMany({}),
    Agent.deleteMany({}),
    Testimonial.deleteMany({}),
    BlogPost.deleteMany({}),
    Neighborhood.deleteMany({}),
  ]);
  const seeded = await seedDatabaseIfEmpty();
  console.log('MongoDB Atlas seed complete:', seeded);
  await mongoose.disconnect();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCliSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
