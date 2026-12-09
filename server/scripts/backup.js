import fs from 'node:fs/promises';
import path from 'node:path';
import dns from 'node:dns';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import {
  User,
  Agent,
  Listing,
  Testimonial,
  BlogPost,
  Neighborhood,
  Newsletter,
  Inquiry,
} from '../models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function runBackup() {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.resolve(__dirname, '../backups', timestamp);
  await fs.mkdir(backupDir, { recursive: true });

  const collections = {
    users: await User.find().select('-passwordHash').lean(),
    agents: await Agent.find().lean(),
    listings: await Listing.find().lean(),
    testimonials: await Testimonial.find().lean(),
    blogPosts: await BlogPost.find().lean(),
    neighborhoods: await Neighborhood.find().lean(),
    newsletters: await Newsletter.find().lean(),
    inquiries: await Inquiry.find().lean(),
  };

  for (const [name, docs] of Object.entries(collections)) {
    await fs.writeFile(
      path.join(backupDir, `${name}.json`),
      JSON.stringify(docs, null, 2),
      'utf8'
    );
  }

  const manifest = {
    createdAt: new Date().toISOString(),
    counts: Object.fromEntries(Object.entries(collections).map(([k, v]) => [k, v.length])),
  };
  await fs.writeFile(path.join(backupDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  console.log(`Backup completed: ${backupDir}`);
  console.log('Document counts:', manifest.counts);
  await mongoose.connection.close();
}

runBackup().catch((err) => {
  console.error('Backup failed:', err.message);
  process.exit(1);
});
