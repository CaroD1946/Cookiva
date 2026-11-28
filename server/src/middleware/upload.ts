import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { env } from '../env';
import { HttpError } from '../lib/http';

/** Mime type → extension whitelist. Anything else is rejected before touching disk. */
const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

export const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);

if (!env.cloudinaryEnabled) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const storage = env.cloudinaryEnabled
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, uploadRoot),
      filename: (_req, file, cb) => {
        const ext = ALLOWED_MIME[file.mimetype] ?? path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${randomBytes(6).toString('hex')}${ext}`);
      },
    });

export const uploadImage = multer({
  storage,
  limits: { fileSize: env.maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME[file.mimetype]) {
      cb(new HttpError(415, 'Chỉ chấp nhận ảnh JPG, PNG, WEBP, GIF hoặc AVIF.'));
      return;
    }
    cb(null, true);
  },
});
