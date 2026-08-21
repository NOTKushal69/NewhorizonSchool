import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { createVideo, getAllVideos, parseYouTubeId } from "@/lib/videos-data";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const videos = await getAllVideos();
    return NextResponse.json({ videos });
  } catch (err) {
    console.error("Failed to list videos:", err);
    return NextResponse.json({ error: "Failed to load videos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!title || !rawUrl) {
      return NextResponse.json({ error: "Title and YouTube link are required." }, { status: 400 });
    }

    const youtubeId = parseYouTubeId(rawUrl);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "Couldn't recognize that as a YouTube video link." },
        { status: 400 }
      );
    }

    const id = await createVideo({ title, youtubeId });
    return NextResponse.json({ ok: true, id, youtubeId }, { status: 201 });
  } catch (err) {
    console.error("Failed to add video:", err);
    return NextResponse.json({ error: "Failed to add the video." }, { status: 500 });
  }
}
