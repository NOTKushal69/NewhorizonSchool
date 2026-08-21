import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type UploadFolder = "gallery" | "slider" | "popup";

export class UploadError extends Error {}

/**
 * Validates and saves an uploaded image file to /public/uploads/<folder>,
 * returning the public URL path to store in the database.
 *
 * Note: this writes to the local filesystem, which works on a normal
 * always-on Node server (VPS, cPanel Node app, etc.) but NOT on stateless
 * serverless platforms with a read-only filesystem (e.g. Vercel's default
 * runtime) — there, uploads would need to go to object storage (S3, etc.)
 * instead.
 */
export async function saveUploadedImage(file: File, folder: UploadFolder): Promise<string> {
  if (!file || file.size === 0) {
    throw new UploadError("No file was uploaded.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new UploadError("Image is too large. Maximum size is 8MB.");
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new UploadError("Unsupported file type. Please upload a JPG, PNG, WEBP or GIF image.");
  }

  const dir = path.join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/${folder}/${filename}`;
}
