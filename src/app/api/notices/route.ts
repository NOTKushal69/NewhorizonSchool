import { NextResponse } from "next/server";

import { getPublishedNotices } from "@/lib/notices-data";

export async function GET() {
  try {
    const notices = await getPublishedNotices();
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("Failed to fetch notices:", err);
    return NextResponse.json({ error: "Failed to load notices." }, { status: 500 });
  }
}
