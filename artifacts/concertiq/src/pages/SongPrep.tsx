import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "wouter";
import { ArrowLeft, ExternalLink, Flame, ChevronRight, ChevronLeft, CheckCircle2, Mic2 } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { usePrep } from "@/context/PrepContext";
import { useGetLyrics, getGetLyricsQueryKey } from "@workspace/api-client-react";
import { LyricStage } from "@/components/LyricStage";
import { KaraokeMode } from "@/components/KaraokeMode";
import { AudioBriefing } from "@/components/AudioBriefing";
import { StemPlayer } from "@/components/StemPlayer";
import { PartnerBadge } from "@/components/PartnerBadge";

function energyColor(e: number) {
  if (e >= 75) return "#EF4444";
  if (e >= 45) return "#F5A623";
  return "#3B82F6";
}

const EQ_CLASSES = ["eq-bar-1","eq-bar-2","eq-bar-3","eq-bar-4","eq-bar-5"];
const EQ_HEIGHTS = [18, 12, 20, 10, 16];

export default function SongPrep() {
  const { trackId } = useParams();
  const { searchResult } = useSearchContext();
  const { visitedIds, preppedIds, markVisited, markPrepped } = usePrep();
  const [, setLocation] = useLocation();
  const [showPreppedAnim, setShowPreppedAnim] = useState(false);
  const [karaokeOpen, setKaraokeOpen] = useState(false);

  useEffect(() => { if (!searchResult) setLocation("/"); }, [searchResult, setLocation]);

  // Mark visited as soon as the page mounts
  useEffect(() => {
    if (trackId) markVisited(trackId);
  }, [trackId, markVisited]);

  if (!searchResult || !trackId) return null;

  const songIndex = searchResult.setlist.findIndex(s => s.trackId === trackId);
  const song      = searchResult.setlist[songIndex];
  const prevSong  = searchResult.setlist[songIndex - 1] ?? null;
  const nextSong  = searchResult.setlist[songIndex + 1] ?? null;

  if (!song) return (
    <div className="min-h-screen flex items-center justify-center text-center">
      <div>
        <p className="mb-4 font-mono text-muted-foreground uppercase">Track not found</p>
        <Link href="/results" className="text-primary hover:underline font-mono">Return to Results</Link>
      </div>
    </div>
  );

  const color      = energyColor(song.energy);
  const isPrepped  = preppedIds.has(song.trackId);
  const isVisited  = visitedIds.has(song.trackId);
  const showEQ     = song.energy >= 70;
  const spotifyUrl = song.spotifyId ? `https://open.spotify.com/track/${song.spotifyId}` : null;

  const handleMarkPrepped = () => {
    markPrepped(song.trackId);
    setShowPreppedAnim(true);
  };

  const { data: lyricsData, isLoading: isLoadingLyrics } = useGetLyrics(trackId, {
    query: { enabled: !!trackId, queryKey: getGetLyricsQueryKey(trackId) },
  });

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 relative">

      {/* Subtle spotlight for the prep room */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${color}12 0%, transparent 70%)`,
          filter: "blur(40px)",
        }} />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/[0.06]"
        style={{ background: "rgba(8,8,16,0.92)" }}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/results"
            className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-xs uppercase tracking-widest shrink-0">
            <ArrowLeft className="w-4 h-4" /> Setlist
          </Link>

          {/* Song nav */}
          <div className="flex items-center gap-2">
            {prevSong && (
              <Link href={`/song/${prevSong.trackId}`}>
                <button className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <ChevronLeft className="w-3 h-3" />
                  <span className="hidden sm:inline truncate max-w-[80px]">{prevSong.title}</span>
                </button>
              </Link>
            )}
            <span className="font-display text-base tracking-wider text-primary shrink-0">
              {songIndex + 1} / {searchResult.setlist.length}
            </span>
            {nextSong && (
              <Link href={`/song/${nextSong.trackId}`}>
                <button className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <span className="hidden sm:inline truncate max-w-[80px]">{nextSong.title}</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </Link>
            )}
          </div>

          <span className="font-display text-base text-muted-foreground/40 shrink-0 hidden sm:block tracking-wide">
            {searchResult.artist.name}
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl relative z-10">

        {/* Song hero */}
        <div className="mb-8">
          {/* Tags */}
          <div className="flex items-center flex-wrap gap-2 mb-3">
            {song.mustKnow && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] px-3 py-1 rounded-full"
                style={{ background: "rgba(245,166,35,0.12)", border: "1px solid rgba(245,166,35,0.35)", color: "#F5A623" }}>
                <Flame className="w-3 h-3" />
                Must Know — learn this before the show
              </span>
            )}
            {isPrepped ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] px-3 py-1 rounded-full check-in"
                style={{ background: "rgba(57,255,20,0.1)", border: "1px solid rgba(57,255,20,0.3)", color: "#39FF14" }}>
                <CheckCircle2 className="w-3 h-3" />
                Prepped ✓
              </span>
            ) : isVisited ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] px-3 py-1 rounded-full"
                style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.25)", color: "#06B6D4" }}>
                <CheckCircle2 className="w-2.5 h-2.5" />
                Visited
              </span>
            ) : null}

            {/* EQ bars for high energy */}
            {showEQ && (
              <div className="flex items-end gap-[2px] h-5 ml-2 opacity-70">
                {EQ_HEIGHTS.map((h, i) => (
                  <div key={i} className={`eq-bar ${EQ_CLASSES[i]} w-[3px]`} style={{ height: h, background: color }} />
                ))}
              </div>
            )}
          </div>

          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-5xl md:text-7xl mb-3 leading-none" style={{ textShadow: `0 0 60px ${color}20` }}>
                {song.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
                <span className="text-muted-foreground uppercase tracking-widest">{searchResult.artist.name}</span>
                {song.mood && (
                  <>
                    <span className="text-muted-foreground/30">·</span>
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase tracking-widest text-muted-foreground"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      {song.mood}
                    </span>
                  </>
                )}
                <span className="text-muted-foreground/30">·</span>
                <span style={{ color }}>Energy {song.energy}/100</span>
                {song.probability && (
                  <>
                    <span className="text-muted-foreground/30">·</span>
                    <span style={{ color }}>{Math.round(song.probability)}% likely</span>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              {spotifyUrl && (
                <a href={spotifyUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider transition-all hover:scale-105"
                  style={{ background: "rgba(30,215,96,0.1)", border: "1px solid rgba(30,215,96,0.3)", color: "#1ED760" }}>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                  </svg>
                  Listen
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              )}

              {/* Karaoke button */}
              <button onClick={() => setKaraokeOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider transition-all hover:scale-105"
                style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.35)", color: "#8B5CF6" }}>
                <Mic2 className="w-4 h-4" />
                Karaoke
              </button>

              {!isPrepped && (
                <button onClick={handleMarkPrepped}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider transition-all hover:scale-105"
                  style={{
                    background: showPreppedAnim ? "rgba(57,255,20,0.15)" : "rgba(255,255,255,0.05)",
                    border: showPreppedAnim ? "1px solid rgba(57,255,20,0.4)" : "1px solid rgba(255,255,255,0.1)",
                    color: showPreppedAnim ? "#39FF14" : "rgba(255,255,255,0.6)",
                  }}>
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Prepped
                </button>
              )}

              {isPrepped && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider check-in"
                  style={{ background: "rgba(57,255,20,0.12)", border: "1px solid rgba(57,255,20,0.35)", color: "#39FF14" }}>
                  <CheckCircle2 className="w-4 h-4" />
                  Prepped ✓
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Lyrics stage */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex justify-between items-end">
              <h2 className="font-display text-2xl">Stage Monitor</h2>
              <PartnerBadge partner="Musixmatch" />
            </div>
            {isLoadingLyrics ? (
              <div className="rounded-xl h-[400px] flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <span className="font-mono text-muted-foreground animate-pulse uppercase tracking-widest text-sm">Syncing Lyrics…</span>
              </div>
            ) : (
              <LyricStage lines={lyricsData?.lines || []} />
            )}
          </div>

          {/* Side panel */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="font-display text-2xl pb-2 border-b border-white/[0.06]">Briefing Room</h2>
            <AudioBriefing
              songTitle={song.title}
              artist={searchResult.artist.name}
              mood={song.mood}
              energy={song.energy}
              nextSong={nextSong?.title}
            />
            <StemPlayer artist={searchResult.artist.name} title={song.title} />
          </div>
        </div>
      </main>

      {/* Karaoke fullscreen overlay */}
      {karaokeOpen && (
        <KaraokeMode
          lines={lyricsData?.lines || []}
          songTitle={song.title}
          artist={searchResult.artist.name}
          title={song.title}
          color={color}
          spotifyUrl={spotifyUrl}
          onClose={() => setKaraokeOpen(false)}
        />
      )}
    </div>
  );
}
