import fs from 'node:fs/promises';
import path from 'node:path';
import dns from 'node:dns';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import {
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

const MODEL_MAP = {
  agents: Agent,
  listings: Listing,
  testimonials: Testimonial,
  blogPosts: BlogPost,
  neighborhoods: Neighborhood,
  newsletters: Newsletter,
  inquiries: Inquiry,
};

async function runRestore() {
  const targetArg = process.argv[2];
  const backupsRoot = path.resolve(__dirname, '../backups');

  let targetDir;
  if (targetArg) {
    targetDir = path.isAbsolute(targetArg) ? targetArg : path.join(backupsRoot, targetArg);
  } else {
    const entries = await fs.readdir(backupsRoot, { withFileTypes: true });
    const dirs = entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort()
      .reverse();
    if (dirs.length === 0) {
      throw new Error('No backups found in server/backups/');
    }
    targetDir = path.join(backupsRoot, dirs[0]);
  }

  dns.setServers(['8.8.8.8', '8.8.4.4']);
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  console.log(`Restoring from ${targetDir}...`);

  for (const [name, Model] of Object.entries(MODEL_MAP)) {
    const filePath = path.join(targetDir, `${name}.json`);
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const docs = JSON.parse(raw);
      if (Array.isArray(docs) && docs.length > 0) {
        const ops = docs.map((doc) => ({
          replaceOne: {
            filter: { _id: doc._id },
            replacement: doc,
            upsert: true,
          },
        }));
        await Model.bulkWrite(ops);
        console.log(`Restored ${docs.length} ${name} documents.`);
      }
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }

  console.log('Restore completed.');
  await mongoose.connection.close();
}

runRestore().catch((err) => {
  console.error('Restore failed:', err.message);
  process.exit(1);
});
