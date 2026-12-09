import fs from 'node:fs/promises';
import path from 'node:path';
import dns from 'node:dns';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { uploadMediaBuffer, isCloudStorageConfigured } from '../services/cloudStorage.js';
import { Agent, BlogPost, Listing, MediaAsset, Testimonial } from '../models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const CLIENT_PUBLIC_DIR = path.resolve(__dirname, '../../client/public');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full)));
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (MIME_BY_EXT[ext]) files.push(full);
    }
  }
  return files;
}

async function runCloudMediaMigration() {
  if (!isCloudStorageConfigured()) {
    console.log(
      'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) not set. Skipping remote upload.'
    );
    return;
  }

  dns.setServers(['8.8.8.8', '8.8.4.4']);
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

  const mediaFiles = [
    ...(await walkFiles(path.join(CLIENT_PUBLIC_DIR, 'assets'))),
    ...(await walkFiles(path.join(CLIENT_PUBLIC_DIR, 'videos'))),
  ];

  const urlMapping = new Map();
  for (const fullPath of mediaFiles) {
    const relUrl = '/' + path.relative(CLIENT_PUBLIC_DIR, fullPath).replace(/\\/g, '/');
    const ext = path.extname(fullPath).toLowerCase();
    const mimeType = MIME_BY_EXT[ext];
    const buffer = await fs.readFile(fullPath);

    const uploaded = await uploadMediaBuffer({
      buffer,
      mimeType,
      originalName: path.basename(fullPath),
      folder: 'find-realestate-seed',
    });

    await MediaAsset.create({
      ...uploaded,
      mimeType,
      originalName: path.basename(fullPath),
    });

    urlMapping.set(relUrl, uploaded.url);
    console.log(`Uploaded ${relUrl} -> ${uploaded.url}`);
  }

  // Update database document image/video URLs
  for (const [localUrl, cloudUrl] of urlMapping.entries()) {
    await Listing.updateMany({ images: localUrl }, { $set: { 'images.$[elem]': cloudUrl } }, { arrayFilters: [{ elem: localUrl }] });
    await Agent.updateMany({ image: localUrl }, { $set: { image: cloudUrl } });
    await BlogPost.updateMany({ image: localUrl }, { $set: { image: cloudUrl } });
    await Testimonial.updateMany({ image: localUrl }, { $set: { image: cloudUrl } });
  }

  console.log(`Cloud migration complete. Updated ${urlMapping.size} media assets.`);
  await mongoose.connection.close();
}

runCloudMediaMigration().catch((err) => {
  console.error('Cloud media migration failed:', err.message);
  process.exit(1);
});
