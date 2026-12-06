import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
const AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/aac",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "audio/webm",
  "audio/opus",
  "application/octet-stream",
]);

function allowedHosts(): Set<string> {
  return new Set(
    (process.env.BARUPPLAY_DOWNLOAD_HOSTS || "")
      .split(",")
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean)
  );
}

function safeFilename(pathname: string): string {
  const raw = pathname.split("/").filter(Boolean).pop() || "barupplay-audio";
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // keep original
  }

  const cleaned = decoded
    .replace(/[^\w.\- ()]/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);

  return cleaned || "barupplay-audio";
}

export async function POST(request: Request) {
  const hosts = allowedHosts();

  if (hosts.size === 0) {
    return NextResponse.json(
      {
        error:
          "Downloads are not configured yet. Add approved audio hosts to BARUPPLAY_DOWNLOAD_HOSTS.",
      },
      { status: 503 }
    );
  }

  let sourceUrl: URL;

  try {
    const body = await request.json();
    sourceUrl = new URL(String(body.url || "").trim());
  } catch {
    return NextResponse.json(
      { error: "Please enter a valid direct audio file URL." },
      { status: 400 }
    );
  }

  if (
    sourceUrl.protocol !== "https:" ||
    sourceUrl.username ||
    sourceUrl.password ||
    (sourceUrl.port && sourceUrl.port !== "443") ||
    !hosts.has(sourceUrl.hostname.toLowerCase())
  ) {
    return NextResponse.json(
      {
        error:
          "This audio host is not approved for downloads. Use a direct audio link from an approved source.",
      },
      { status: 403 }
    );
  }

  try {
    const upstream = await fetch(sourceUrl.toString(), {
      method: "GET",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
      headers: {
        Accept: "audio/*, application/octet-stream;q=0.9",
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "The audio file could not be retrieved from its source." },
        { status: 502 }
      );
    }

    const contentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!AUDIO_TYPES.has(contentType) && !contentType.startsWith("audio/")) {
      await upstream.body.cancel();
      return NextResponse.json(
        { error: "The supplied link does not point to a supported audio file." },
        { status: 415 }
      );
    }

    const announcedLength = Number(upstream.headers.get("content-length") || 0);
    if (announcedLength > MAX_FILE_SIZE) {
      await upstream.body.cancel();
      return NextResponse.json(
        { error: "The audio file is larger than the 100 MB download limit." },
        { status: 413 }
      );
    }

    const reader = upstream.body.getReader();
    let bytesSent = 0;

    const limitedStream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const { done, value } = await reader.read();
          if (done) {
            controller.close();
            return;
          }

          bytesSent += value.byteLength;
          if (bytesSent > MAX_FILE_SIZE) {
            await reader.cancel();
            controller.error(new Error("Audio file exceeds the 100 MB limit."));
            return;
          }

          controller.enqueue(value);
        } catch (error) {
          controller.error(error);
        }
      },
      cancel() {
        return reader.cancel();
      },
    });

    const filename = safeFilename(sourceUrl.pathname);
    const encodedFilename = encodeURIComponent(filename);

    return new Response(limitedStream, {
      status: 200,
      headers: {
        "Content-Type": contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("BarupPlay audio download error:", error);
    return NextResponse.json(
      {
        error:
          "The download could not be completed. Check the link and try again.",
      },
      { status: 502 }
    );
  }
}