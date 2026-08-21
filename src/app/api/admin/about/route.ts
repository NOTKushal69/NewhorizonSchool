import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { getAboutContent, normalizeAboutInput, updateAboutContent } from "@/lib/about-data";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const about = await getAboutContent();
    return NextResponse.json({ about });
  } catch (err) {
    console.error("Failed to fetch about content:", err);
    return NextResponse.json({ error: "Failed to load About Us content." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = normalizeAboutInput(body);
    if (!input) {
      return NextResponse.json(
        { error: "Intro, history, mission, vision and principal's message are required." },
        { status: 400 }
      );
    }

    await updateAboutContent(input);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to update about content:", err);
    return NextResponse.json({ error: "Failed to save changes." }, { status: 500 });
  }
}
