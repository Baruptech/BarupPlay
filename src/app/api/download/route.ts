
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Audio downloads are not available yet. BarupPlay currently supports Spotify track discovery and playback.",
    },
    { status: 501 }
  );
}
