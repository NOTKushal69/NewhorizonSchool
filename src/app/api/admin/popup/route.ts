import { NextResponse } from "next/server";

import { getSessionFromCookies } from "@/lib/auth";
import { getPopupSettings, updatePopupSettings } from "@/lib/popup-data";
import { saveUploadedImage, UploadError } from "@/lib/uploads";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const popup = await getPopupSettings();
    return NextResponse.json({ popup });
  } catch (err) {
    console.error("Failed to fetch popup settings:", err);
    return NextResponse.json({ error: "Failed to load popup settings." }, { status: 500 });
  }
}

// A multipart POST (not JSON) so an image file can optionally be included
// alongside the on/off toggle and link — the image is only replaced when a
// new file is actually attached.
export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const enabled = formData.get("enabled") === "true";
    const linkUrl = (formData.get("linkUrl") as string | null)?.trim() || "/admissions";
    const file = formData.get("file");

    const current = await getPopupSettings();
    let imageSrc = current.imageSrc;

    if (file instanceof File && file.size > 0) {
      imageSrc = await saveUploadedImage(file, "popup");
    }

    await updatePopupSettings({ enabled, imageSrc, linkUrl });
    return NextResponse.json({ ok: true, imageSrc });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Failed to update popup settings:", err);
    return NextResponse.json({ error: "Failed to save changes." }, { status: 500 });
  }
}
