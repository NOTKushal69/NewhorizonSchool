import { NextResponse } from "next/server";

import { getPublishedEvents } from "@/lib/events-data";

export async function GET() {
  try {
    const events = await getPublishedEvents();
    return NextResponse.json({ events });
  } catch (err) {
    console.error("Failed to fetch events:", err);
    return NextResponse.json({ error: "Failed to load events." }, { status: 500 });
  }
}
