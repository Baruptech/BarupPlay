"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import MobileNavigation from "@/components/MobileNavigation";
import DirectAudioDownloader from "@/components/DirectAudioDownloader";
import {
  Music2,
  Search,
  Heart,
  Clock3,
  Home,
  Download,
  Menu,
  X,
  ExternalLink,
  Play,
  Headphones,
  Link2,
  Loader2,
  Trash2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

interface Song {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  spotifyUrl: string;
  embedUrl: string;
}

type Tab = "home" | "favorites" | "history" | "downloads";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [song, setSong] = useState<Song | null>(null);
  const [favorites, setFavorites] = useState<Song[]>([]);
  const [history, setHistory] = useState<Song[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedFavorites = localStorage.getItem("barupplay-favorites");
      const savedHistory = localStorage.getItem("barupplay-history");

      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }

      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch {
      localStorage.removeItem("barupplay-favorites");
      localStorage.removeItem("barupplay-history");
    }

    setReady(true);
  }, []);

  const saveFavorites = (items: Song[]) => {
    setFavorites(items);
    localStorage.setItem("barupplay-favorites", JSON.stringify(items));
  };

  const saveHistory = (items: Song[]) => {
    setHistory(items);
    localStorage.setItem("barupplay-history", JSON.stringify(items));
  };

  const searchSong = async (event: FormEvent) => {
    event.preventDefault();

    if (!url.trim()) {
      setError("Paste a Spotify song link first.");
      return;
    }

    setLoading(true);
    setError("");
    setSong(null);
    setActiveTab("home");

    try {
      const response = await fetch("/api/spotify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to identify this song.");
      }

      const foundSong: Song = data;

      setSong(foundSong);

      const updatedHistory = [
        foundSong,
        ...history.filter((item) => item.id !== foundSong.id),
      ].slice(0, 30);

      saveHistory(updatedHistory);
      setUrl("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (item: Song) => {
    const exists = favorites.some((favorite) => favorite.id === item.id);

    if (exists) {
      saveFavorites(favorites.filter((favorite) => favorite.id !== item.id));
    } else {
      saveFavorites([item, ...favorites]);
    }
  };

  const isFavorite = (id: string) =>
    favorites.some((item) => item.id === id);

  const openSong = (item: Song) => {
    setSong(item);
    setActiveTab("home");
    setError("");
  };

  const clearHistory = () => {
    saveHistory([]);
    setSong(null);
  };

  const navigation = [
    { id: "home" as Tab, label: "Home", icon: Home },
    { id: "favorites" as Tab, label: "Favorites", icon: Heart },
    { id: "history" as Tab, label: "Recently played", icon: Clock3 },
    { id: "downloads" as Tab, label: "Downloads", icon: Download },
  ];

  const currentList =
    activeTab === "favorites"
      ? favorites
      : activeTab === "history"
        ? history
        : [];

  const pageTitle = {
    home: "Discover Music",
    favorites: "Your Favorites",
    history: "Recently Played",
    downloads: "Your Downloads",
  }[activeTab];

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#031C13] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00D978]" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#031C13] text-white">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#031C13]/95 backdrop-blur-xl lg:hidden">
        <div className="flex h-[72px] items-center justify-between px-5">
          <a href="/" className="flex items-center gap-3">
            <img
              src="/icons/icon-192.png"
              alt="BarupPlay"
              className="h-10 w-10 rounded-xl"
            />
            <span className="text-xl font-black tracking-tight">
              Barup<span className="text-[#00D978]">Play</span>
            </span>
          </a>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl border border-white/10 p-2.5"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[260px] flex-col border-r border-white/[0.06] bg-[#051A12] px-6 py-7 lg:flex">
          <a href="/" className="mb-12 flex items-center gap-3">
            <img
              src="/icons/icon-192.png"
              alt="BarupPlay"
              className="h-11 w-11 rounded-xl"
            />
            <span className="text-2xl font-black tracking-tight">
              Barup<span className="text-[#00D978]">Play</span>
            </span>
          </a>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#00D978]/10 text-[#00D978]"
                      : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-[#00D978]/15 bg-gradient-to-br from-[#00D978]/10 to-transparent p-4">
            <Headphones className="mb-3 text-[#00D978]" size={25} />
            <h3 className="font-bold">Music your way.</h3>
            <p className="mt-2 text-xs leading-5 text-gray-400">
              Discover tracks and enjoy your personal music experience.
            </p>
            <a
              href="https://open.spotify.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center gap-2 text-xs font-bold text-[#00D978]"
            >
              Open Spotify <ArrowUpRight size={14} />
            </a>
          </div>
        </aside>

        {/* Mobile side menu (secondary) */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 lg:hidden">
            <div className="absolute left-0 top-0 h-full w-[290px] border-r border-white/10 bg-[#051A12] p-6">
              <div className="mb-10 flex items-center justify-between">
                <span className="text-xl font-black">
                  Barup<span className="text-[#00D978]">Play</span>
                </span>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation"
                >
                  <X />
                </button>
              </div>

              <nav className="space-y-3">
                {navigation.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-4 rounded-xl px-4 py-4 text-sm ${
                        activeTab === item.id
                          ? "bg-[#00D978]/10 text-[#00D978]"
                          : "text-gray-400"
                      }`}
                    >
                      <Icon size={20} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main content */}
        <section className="w-full pb-28 lg:ml-[260px] lg:pb-12">
          <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
            {/* Desktop top bar */}
            <div className="mb-10 hidden items-center justify-between lg:flex">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  YOUR PERSONAL MUSIC SPACE
                </p>
                <h1 className="mt-2 text-3xl font-black">{pageTitle}</h1>
              </div>

              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5">
                <span className="h-2 w-2 rounded-full bg-[#00D978]" />
                <span className="text-xs text-gray-400">Music discovery</span>
              </div>
            </div>

            {/* Mobile page heading */}
            <div className="mb-8 lg:hidden">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#00D978]">
                YOUR PERSONAL MUSIC SPACE
              </p>
              <h1 className="mt-2 text-3xl font-black">{pageTitle}</h1>
            </div>

            {/* Hero + Search */}
            {activeTab === "home" && (
              <div className="relative mb-10 overflow-hidden rounded-[28px] border border-[#00D978]/15 bg-gradient-to-br from-[#0B3927] via-[#06251A] to-[#031C13] p-6 sm:p-10 lg:p-12">
                <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#00D978]/10 blur-[90px]" />

                <div className="relative z-10 max-w-3xl">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#00D978]/20 bg-[#00D978]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#00D978]">
                    <Sparkles size={13} />
                    Music discovery made simple
                  </div>

                  <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                    Your music.
                    <br />
                    Your <span className="text-[#00D978]">moment.</span>
                  </h2>

                  <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 sm:text-base">
                    Paste a Spotify track link to discover its details, explore
                    its artwork and listen through the official Spotify player.
                  </p>
                  <form
                    onSubmit={searchSong}
                    className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#031C13]/80 p-2.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                      <Link2 className="shrink-0 text-[#00D978]" size={20} />
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => {
                          setUrl(e.target.value);
                          setError("");
                        }}
                        onPaste={() => setError("")}
                        placeholder="Paste Spotify track link here..."
                        className="min-w-0 w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-gray-500"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#00D978] px-7 py-4 text-sm font-black text-[#031C13] transition hover:bg-[#39FF88] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="animate-spin" size={18} />
                      ) : (
                        <Search size={18} />
                      )}
                      {loading ? "Searching..." : "Find Music"}
                    </button>
                  </form>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                    >
                      {error}
                    </div>
                  )}

                  <p className="mt-4 text-xs text-gray-500">
                    Supports official Spotify track links and Spotify track URIs.
                  </p>
                </div>
              </div>
            )}
{activeTab === "home" && <DirectAudioDownloader />}
            {/* Song result + player */}
            {activeTab === "home" && song && (
              <section className="mb-10">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#00D978]">
                      Your selection
                    </p>
                    <h2 className="mt-1 text-xl font-black">Song details</h2>
                  </div>

                  <button
                    onClick={() => toggleFavorite(song)}
                    className={`rounded-xl border p-3 transition ${
                      isFavorite(song.id)
                        ? "border-[#00D978]/30 bg-[#00D978]/10 text-[#00D978]"
                        : "border-white/10 text-gray-400 hover:text-[#00D978]"
                    }`}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      size={20}
                      fill={isFavorite(song.id) ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
                  {/* Track info */}
                  <div className="rounded-3xl border border-white/[0.07] bg-[#071F18] p-5 sm:p-7">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <img
                        src={song.artwork}
                        alt={`${song.title} artwork`}
                        className="aspect-square w-full rounded-2xl object-cover sm:w-40"
                      />

                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#00D978]">
                          Spotify track
                        </span>
                        <h3 className="mt-3 break-words text-xl font-black sm:text-2xl">
                          {song.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-400">
                          {song.artist}
                        </p>

                        <a
                          href={song.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#00D978]/40 hover:text-[#00D978]"
                        >
                          Open on Spotify
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>

                    <div className="mt-7 flex items-center gap-3 rounded-xl bg-[#00D978]/[0.06] p-4">
                      <Music2 className="shrink-0 text-[#00D978]" size={20} />
                      <p className="text-xs leading-5 text-gray-400">
                        Song information retrieved from Spotify&apos;s public
                        embed metadata.
                      </p>
                    </div>
                  </div>

                  {/* Spotify player */}
                  <div className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#071F18] p-4 sm:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Play className="text-[#00D978]" size={18} />
                      <h3 className="font-bold">Listen to this track</h3>
                    </div>

                    <iframe
                      key={song.id}
                      src={song.embedUrl}
                      title={`Spotify player for ${song.title}`}
                      width="100%"
                      height="352"
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      className="rounded-xl border-0"
                    />

                    <p className="mt-3 text-center text-[11px] leading-5 text-gray-500">
                      Playback is provided by Spotify. Availability and account
                      requirements depend on Spotify.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Favorites / History / Downloads */}
            {activeTab !== "home" && (
              <section className="mb-10">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">
                      YOUR PERSONAL COLLECTION
                    </p>
                    <h2 className="mt-2 text-2xl font-black">{pageTitle}</h2>
                  </div>

                  {activeTab === "history" && history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-gray-400 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                      Clear
                    </button>
                  )}
                </div>

                {activeTab === "downloads" ? (
                  <div className="rounded-3xl border border-white/[0.07] bg-[#071F18] p-8 text-center sm:p-12">
                    <Download
                      className="mx-auto mb-5 text-[#00D978]"
                      size={38}
                    />
                    <h3 className="text-lg font-bold">
                      Your downloads will appear here
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-400">
                      This section will hold audio files that are legally
                      available for download and that you have permission to
                      save.
                    </p>
                  </div>
                ) : currentList.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/10 bg-[#071F18]/60 p-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00D978]/10">
                      {activeTab === "favorites" ? (
                        <Heart className="text-[#00D978]" size={28} />
                      ) : (
                        <Clock3 className="text-[#00D978]" size={28} />
                      )}
                    </div>
                    <h3 className="text-lg font-bold">Nothing here yet</h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Search for a Spotify track to start building your
                      collection.
                    </p>
                    <button
                      onClick={() => setActiveTab("home")}
                      className="mt-6 rounded-xl bg-[#00D978] px-6 py-3 text-sm font-bold text-[#031C13]"
                    >
                      Discover Music
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {currentList.map((item) => (
                      <div
                        key={item.id}
                        className="group flex gap-4 rounded-2xl border border-white/[0.07] bg-[#071F18] p-4 transition hover:border-[#00D978]/30"
                      >
                        <button
                          onClick={() => openSong(item)}
                          className="relative shrink-0"
                          aria-label={`Open ${item.title}`}
                        >
                          <img
                            src={item.artwork}
                            alt=""
                            className="h-20 w-20 rounded-xl object-cover"
                          />
                          <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50 opacity-0 transition group-hover:opacity-100">
                            <Play fill="white" size={24} />
                          </span>
                        </button>

                        <div className="min-w-0 flex-1">
                          <button
                            onClick={() => openSong(item)}
                            className="block w-full truncate text-left text-sm font-bold hover:text-[#00D978]"
                          >
                            {item.title}
                          </button>
                          <p className="mt-2 truncate text-xs text-gray-500">
                            {item.artist}
                          </p>

                          <div className="mt-4 flex items-center justify-between">
                            <button
                              onClick={() => openSong(item)}
                              className="text-xs font-bold text-[#00D978]"
                            >
                              Open track
                            </button>
                            <button
                              onClick={() => toggleFavorite(item)}
                              aria-label="Toggle favorite"
                              className="text-[#00D978]"
                            >
                              <Heart
                                size={17}
                                fill={
                                  isFavorite(item.id) ? "currentColor" : "none"
                                }
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Recently searched on home */}
            {activeTab === "home" && !song && history.length > 0 && (
              <section className="mb-10">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      YOUR COLLECTION
                    </p>
                    <h2 className="mt-2 text-xl font-black">
                      Recently searched
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveTab("history")}
                    className="text-xs font-bold text-[#00D978]"
                  >
                    View all
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {history.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => openSong(item)}
                      className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#071F18] p-4 text-left transition hover:border-[#00D978]/30"
                    >
                      <img
                        src={item.artwork}
                        alt=""
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">
                          {item.title}
                        </p>
                        <p className="mt-1 truncate text-xs text-gray-500">
                          {item.artist}
                        </p>
                      </div>
                      <Play className="shrink-0 text-[#00D978]" size={19} />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Footer */}
            <footer className="mt-16 border-t border-white/[0.06] pt-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <img
                    src="/icons/icon-192.png"
                    alt=""
                    className="h-7 w-7 rounded-lg"
                  />
                  <span className="text-sm font-black">
                    Barup<span className="text-[#00D978]">Play</span>
                  </span>
                </div>
                <p className="text-xs leading-5 text-gray-500">
                  An independent music companion. Not affiliated with Spotify.
                </p>
              </div>
              <p className="mt-5 text-center text-[10px] text-gray-600">
                © {new Date().getFullYear()} BarupPlay. All rights reserved.
              </p>
            </footer>
          </div>
        </section>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNavigation
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          setMenuOpen(false);
        }}
      />
    </main>
  );
}