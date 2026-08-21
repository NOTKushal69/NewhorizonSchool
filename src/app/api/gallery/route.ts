import { NextResponse } from "next/server";

import { getGalleryImages } from "@/lib/gallery-data";

export async function GET() {
  try {
    const images = await getGalleryImages();
    return NextResponse.json({ images });
  } catch (err) {
    console.error("Failed to fetch gallery images:", err);
    return NextResponse.json({ error: "Failed to load gallery images." }, { status: 500 });
  }
}
