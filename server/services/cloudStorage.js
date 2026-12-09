import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../uploads');

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

export function isCloudStorageConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function uploadMediaBuffer({ buffer, mimeType, originalName, folder = 'find-realestate' }) {
  const isImage = ALLOWED_IMAGE_TYPES.has(mimeType);
  const isVideo = ALLOWED_VIDEO_TYPES.has(mimeType);

  if (!isImage && !isVideo) {
    const err = new Error('Unsupported media type. Allowed: JPEG, PNG, WEBP, AVIF, MP4, WEBM.');
    err.statusCode = 400;
    throw err;
  }

  const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  if (buffer.length > maxBytes) {
    const err = new Error(`File exceeds maximum size (${isVideo ? '50MB' : '10MB'}).`);
    err.statusCode = 400;
    throw err;
  }

  const resourceType = isVideo ? 'video' : 'image';

  if (isCloudStorageConfigured()) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const form = new FormData();
    form.append('file', new Blob([buffer], { type: mimeType }), originalName || 'upload');
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
    const res = await fetch(endpoint, { method: 'POST', body: form });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error?.message || 'Cloudinary upload failed');
    }

    return {
      url: data.secure_url,
      publicId: data.public_id,
      provider: 'cloudinary',
      resourceType,
      bytes: data.bytes || buffer.length,
    };
  }

  // Local fallback storage (served via /uploads)
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const ext = path.extname(originalName || '').replace(/[^a-zA-Z0-9.]/g, '') || (isVideo ? '.mp4' : '.jpg');
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    provider: 'local',
    resourceType,
    bytes: buffer.length,
  };
}
