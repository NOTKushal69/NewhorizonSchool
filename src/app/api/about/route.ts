import { NextResponse } from "next/server";

import { getAboutContent } from "@/lib/about-data";

export async function GET() {
  try {
    const about = await getAboutContent();
    return NextResponse.json({ about });
  } catch (err) {
    console.error("Failed to fetch about content:", err);
    return NextResponse.json({ error: "Failed to load About Us content." }, { status: 500 });
  }
}
