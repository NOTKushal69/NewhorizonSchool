import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { createEvent, getAllEvents, normalizeEventInput } from "@/lib/events-data";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const events = await getAllEvents();
    return NextResponse.json({ events });
  } catch (err) {
    console.error("Failed to list events:", err);
    return NextResponse.json({ error: "Failed to load events." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = normalizeEventInput(body);
    if (!input) {
      return NextResponse.json(
        { error: "Title, date and description are required." },
        { status: 400 }
      );
    }

    const id = await createEvent(input);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("Failed to create event:", err);
    return NextResponse.json({ error: "Failed to create the event." }, { status: 500 });
  }
}
