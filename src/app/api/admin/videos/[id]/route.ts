import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { deleteVideo, setVideoPublished } from "@/lib/videos-data";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId)) {
    return NextResponse.json({ error: "Invalid video id." }, { status: 400 });
  }

  try {
    const body = await request.json();
    await setVideoPublished(videoId, Boolean(body?.published));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to update video:", err);
    return NextResponse.json({ error: "Failed to update the video." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isFinite(videoId)) {
    return NextResponse.json({ error: "Invalid video id." }, { status: 400 });
  }

  try {
    await deleteVideo(videoId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete video:", err);
    return NextResponse.json({ error: "Failed to delete the video." }, { status: 500 });
  }
}
