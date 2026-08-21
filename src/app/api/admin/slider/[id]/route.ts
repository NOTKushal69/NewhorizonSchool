import { unlink } from "fs/promises";
import path from "path";

import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { deleteSlide, getSlideById } from "@/lib/slider-data";

type Params = { params: Promise<{ id: string }> };

const UPLOAD_PREFIX = "/uploads/slider/";

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const slideId = Number(id);
  if (!Number.isFinite(slideId)) {
    return NextResponse.json({ error: "Invalid slide id." }, { status: 400 });
  }

  try {
    const slide = await getSlideById(slideId);
    if (!slide) return NextResponse.json({ error: "Slide not found." }, { status: 404 });

    await deleteSlide(slideId);

    if (slide.src.startsWith(UPLOAD_PREFIX)) {
      const filename = path.basename(slide.src);
      const filePath = path.join(process.cwd(), "public", "uploads", "slider", filename);
      await unlink(filePath).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete slide:", err);
    return NextResponse.json({ error: "Failed to delete the slide." }, { status: 500 });
  }
}
