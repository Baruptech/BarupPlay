
import { NextResponse } from "next/server";

function extractTrackId(input: string): string | null {
  const cleaned = input.trim();

  // Handle spotify:track:URI
  const uriMatch = cleaned.match(/^spotify:track:([A-Za-z0-9]{22})$/i);
  if (uriMatch) return uriMatch[1];

  try {
    const url = new URL(cleaned);

    // Only allow official Spotify domains
    if (
      url.protocol !== "https:" ||
      !["open.spotify.com", "spotify.com"].includes(
        url.hostname.replace(/^www\./, "")
      )
    ) {
      return null;
    }

    // Support paths like:
    // /track/ID
    // /intl-en/track/ID
    // /track/ID?si=...
    const pathMatch = url.pathname.match(
      /(?:\/intl-[a-z]{2})?\/track\/([A-Za-z0-9]{22})/i
    );

    if (pathMatch) return pathMatch[1];
  } catch {
    return null;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = String(body.url || "").trim();

    if (!input) {
      return NextResponse.json(
        { error: "Please paste a Spotify track link." },
        { status: 400 }
      );
    }

    const trackId = extractTrackId(input);

    if (!trackId) {
      return NextResponse.json(
        {
          error:
            "This doesn't look like a valid Spotify track link. Please use a link that starts with open.spotify.com/track/...",
        },
        { status: 400 }
      );
    }

    const canonicalUrl = `https://open.spotify.com/track/${trackId}`;

    const response = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(canonicalUrl)}`,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            "Spotify could not find this track. Please check the link and try again.",
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (!data.title || !data.thumbnail_url) {
      return NextResponse.json(
        { error: "Incomplete track information received from Spotify." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      id: trackId,
      title: data.title,
      artist: data.author_name || "Unknown artist",
      artwork: data.thumbnail_url,
      spotifyUrl: canonicalUrl,
      embedUrl: `https://open.spotify.com/embed/track/${trackId}`,
    });
  } catch (error) {
    console.error("Spotify metadata error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while fetching the track. Please try again.",
      },
      { status: 500 }
    );
  }
}
