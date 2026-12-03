
import Link from "next/link";
import { Home, Music2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#031C13] px-5 text-white">
      <div className="w-full max-w-md text-center">

        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#00D978]/20 bg-[#00D978]/10">
          <Music2 size={38} className="text-[#00D978]" />
        </div>

        <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#00D978]">
          BARUPPLAY
        </p>

        <h1 className="mt-5 text-8xl font-black tracking-tight">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold">
          Page not found
        </h2>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          Sorry, we couldn't find the music or page
          you're looking for. Let's get you back to
          discovering music.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#00D978] px-7 py-4 font-bold text-[#031C13] transition hover:bg-[#39FF88]"
        >
          <Home size={19} />
          Back to Home
        </Link>

      </div>
    </main>
  );
}
