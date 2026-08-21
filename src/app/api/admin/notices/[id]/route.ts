import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { deleteNotice, getNoticeById, normalizeNoticeInput, updateNotice } from "@/lib/notices-data";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const noticeId = Number(id);
  if (!Number.isFinite(noticeId)) {
    return NextResponse.json({ error: "Invalid notice id." }, { status: 400 });
  }

  try {
    const existing = await getNoticeById(noticeId);
    if (!existing) {
      return NextResponse.json({ error: "Notice not found." }, { status: 404 });
    }

    const body = await request.json();
    const input = normalizeNoticeInput(body);
    if (!input) {
      return NextResponse.json(
        { error: "Title, category, date and body are required." },
        { status: 400 }
      );
    }

    await updateNotice(noticeId, input);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to update notice:", err);
    return NextResponse.json({ error: "Failed to update the notice." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const noticeId = Number(id);
  if (!Number.isFinite(noticeId)) {
    return NextResponse.json({ error: "Invalid notice id." }, { status: 400 });
  }

  try {
    await deleteNotice(noticeId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete notice:", err);
    return NextResponse.json({ error: "Failed to delete the notice." }, { status: 500 });
  }
}
