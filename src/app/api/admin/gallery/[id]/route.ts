import { unlink } from "fs/promises";
import path from "path";

import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { deleteGalleryImage, getGalleryImageById } from "@/lib/gallery-data";

type Params = { params: Promise<{ id: string }> };

const UPLOAD_PREFIX = "/uploads/gallery/";

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const imageId = Number(id);
  if (!Number.isFinite(imageId)) {
    return NextResponse.json({ error: "Invalid image id." }, { status: 400 });
  }

  try {
    const image = await getGalleryImageById(imageId);
    if (!image) {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }

    await deleteGalleryImage(imageId);

    // Only remove files that were uploaded through the admin panel; photos
    // seeded from the original /public/photos folder are left in place.
    if (image.src.startsWith(UPLOAD_PREFIX)) {
      const filename = path.basename(image.src);
      const filePath = path.join(process.cwd(), "public", "uploads", "gallery", filename);
      await unlink(filePath).catch(() => {
        // Non-fatal — the DB record is already gone, which is what matters.
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete gallery image:", err);
    return NextResponse.json({ error: "Failed to delete the image." }, { status: 500 });
  }
}
