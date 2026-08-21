import { NextResponse } from "next/server";

import { getPopupSettings } from "@/lib/popup-data";

export async function GET() {
  try {
    const popup = await getPopupSettings();
    return NextResponse.json({ popup });
  } catch (err) {
    console.error("Failed to fetch popup settings:", err);
    return NextResponse.json({ error: "Failed to load popup settings." }, { status: 500 });
  }
}
