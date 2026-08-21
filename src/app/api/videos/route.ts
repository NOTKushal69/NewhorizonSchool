import { NextResponse } from "next/server";

import { getPublishedVideos } from "@/lib/videos-data";

export async function GET() {
  try {
    const videos = await getPublishedVideos();
    return NextResponse.json({ videos });
  } catch (err) {
    console.error("Failed to fetch videos:", err);
    return NextResponse.json({ error: "Failed to load videos." }, { status: 500 });
  }
}
