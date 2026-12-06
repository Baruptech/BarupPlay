"use client";

import { useState, type FormEvent } from "react";
import { Download, Link2, Loader2, ShieldCheck } from "lucide-react";

export default function DirectAudioDownloader() {
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleDownload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    let parsed: URL;
    try {
      parsed = new URL(audioUrl.trim());
    } catch {
      setIsError(true);
      setMessage("Paste a valid direct audio file URL.");
      return;
    }

    if (parsed.protocol !== "https:") {
      setIsError(true);
      setMessage("For safety, downloads must use a secure HTTPS link.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: parsed.toString() }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "The audio download failed.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const filenameMatch = disposition.match(
        /filename\*=UTF-8''([^;]+)|filename="([^"]+)"/i
      );
      const filename = filenameMatch
        ? decodeURIComponent(filenameMatch[1] || filenameMatch[2])
        : "barupplay-audio";

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);

      setMessage("Your audio download has started.");
      setAudioUrl("");
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "The download failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-10 rounded-3xl border border-[#00D978]/20 bg-[#071F18] p-5 sm:p-7">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00D978]/10 text-[#00D978]">
          <Download size={21} />
        </div>
        <div>
          <h2 className="text-lg font-black">Download an audio file</h2>
          <p className="mt-1 text-xs text-gray-400">
            Paste a direct link to an audio file you are allowed to save.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleDownload}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#031C13] px-4">
          <Link2 size={18} className="shrink-0 text-[#00D978]" />
          <input
            type="url"
            value={audioUrl}
            onChange={(event) => setAudioUrl(event.target.value)}
            placeholder="https://approved-source.com/song.mp3"
            className="min-w-0 w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-500"
            autoComplete="url"
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading || !audioUrl.trim()}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#00D978] px-6 py-4 text-sm font-black text-[#031C13] transition hover:bg-[#39FF88] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Download size={18} />
          )}
          {loading ? "Preparing..." : "Download audio"}
        </button>
      </form>

      {message && (
        <p
          role="status"
          className={`mt-3 rounded-xl px-4 py-3 text-sm ${
            isError
              ? "border border-red-500/20 bg-red-500/10 text-red-300"
              : "border border-[#00D978]/20 bg-[#00D978]/10 text-[#8BFFC4]"
          }`}
        >
          {message}
        </p>
      )}

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-gray-500">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#00D978]" />
        Spotify track links provide playback and metadata, not downloadable MP3
        files. BarupPlay only downloads direct audio files from hosts approved
        by the site owner. Maximum file size: 100 MB.
      </p>
    </section>
  );
}