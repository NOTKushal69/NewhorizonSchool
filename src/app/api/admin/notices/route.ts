import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { createNotice, getAllNotices, normalizeNoticeInput } from "@/lib/notices-data";

// Note: the middleware already blocks unauthenticated requests to
// /api/admin/*, but each handler also checks the session directly so this
// route is safe even if it's ever called from a different mount path.

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const notices = await getAllNotices();
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("Failed to list notices:", err);
    return NextResponse.json({ error: "Failed to load notices." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = normalizeNoticeInput(body);
    if (!input) {
      return NextResponse.json(
        { error: "Title, category, date and body are required." },
        { status: 400 }
      );
    }

    const id = await createNotice(input);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("Failed to create notice:", err);
    return NextResponse.json({ error: "Failed to create the notice." }, { status: 500 });
  }
}
