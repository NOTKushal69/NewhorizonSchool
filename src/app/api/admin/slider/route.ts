import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { createSlide, getAllSlides } from "@/lib/slider-data";
import { saveUploadedImage, UploadError } from "@/lib/uploads";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const slides = await getAllSlides();
    return NextResponse.json({ slides });
  } catch (err) {
    console.error("Failed to list slider images:", err);
    return NextResponse.json({ error: "Failed to load slider images." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const caption = formData.get("caption");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file was provided." }, { status: 400 });
    }

    const src = await saveUploadedImage(file, "slider");
    const id = await createSlide({
      src,
      caption: typeof caption === "string" ? caption.trim() : "",
    });

    return NextResponse.json({ ok: true, id, src }, { status: 201 });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Failed to upload slide:", err);
    return NextResponse.json({ error: "Failed to upload the image." }, { status: 500 });
  }
}
