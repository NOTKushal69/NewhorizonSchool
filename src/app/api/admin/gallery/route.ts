import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { createGalleryImage, getGalleryImages } from "@/lib/gallery-data";
import { saveUploadedImage, UploadError } from "@/lib/uploads";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const images = await getGalleryImages();
    return NextResponse.json({ images });
  } catch (err) {
    console.error("Failed to list gallery images:", err);
    return NextResponse.json({ error: "Failed to load gallery images." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const alt = formData.get("alt");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file was provided." }, { status: 400 });
    }

    const src = await saveUploadedImage(file, "gallery");
    const id = await createGalleryImage({
      src,
      alt: typeof alt === "string" && alt.trim() ? alt.trim() : "New Horizon school photo",
    });

    return NextResponse.json({ ok: true, id, src }, { status: 201 });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Failed to upload gallery image:", err);
    return NextResponse.json({ error: "Failed to upload the image." }, { status: 500 });
  }
}
