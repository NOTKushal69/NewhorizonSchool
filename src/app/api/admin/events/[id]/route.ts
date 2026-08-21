import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { deleteEvent, getEventById, normalizeEventInput, updateEvent } from "@/lib/events-data";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isFinite(eventId)) {
    return NextResponse.json({ error: "Invalid event id." }, { status: 400 });
  }

  try {
    const existing = await getEventById(eventId);
    if (!existing) return NextResponse.json({ error: "Event not found." }, { status: 404 });

    const body = await request.json();
    const input = normalizeEventInput(body);
    if (!input) {
      return NextResponse.json(
        { error: "Title, date and description are required." },
        { status: 400 }
      );
    }

    await updateEvent(eventId, input);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to update event:", err);
    return NextResponse.json({ error: "Failed to update the event." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isFinite(eventId)) {
    return NextResponse.json({ error: "Invalid event id." }, { status: 400 });
  }

  try {
    await deleteEvent(eventId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete event:", err);
    return NextResponse.json({ error: "Failed to delete the event." }, { status: 500 });
  }
}
