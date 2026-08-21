import { NextResponse } from "next/server";

import { getPublishedSlides } from "@/lib/slider-data";

export async function GET() {
  try {
    const slides = await getPublishedSlides();
    return NextResponse.json({ slides });
  } catch (err) {
    console.error("Failed to fetch slider images:", err);
    return NextResponse.json({ error: "Failed to load slider images." }, { status: 500 });
  }
}
