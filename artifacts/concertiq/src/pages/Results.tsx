import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Printer, MapPin, Calendar, Clock } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { usePrep } from "@/context/PrepContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SetlistCard } from "@/components/SetlistCard";
import { MoodArcChart } from "@/components/MoodArcChart";
import { PartnerBadge } from "@/components/PartnerBadge";
import { PrepScoreRing } from "@/components/PrepScoreRing";
import { ScoreShareCard } from "@/components/ScoreShareCard";
import { LeaderboardTab } from "@/components/LeaderboardTab";
import type { SetlistSong } from "@workspace/api-client-react";

function daysUntil(raw?: string | null): number | null {
  if (!raw) return null;
  const show = new Date(raw); const today = new Date();
  today.setHours(0,0,0,0); show.setHours(0,0,0,0);
  const d = Math.round((show.getTime() - today.getTime()) / 86400000);
  return d >= 0 ? d : null;
}

// Derive tour pattern intel from setlist data
function getTourPatterns(setlist: SetlistSong[]) {
  if (!setlist.length) return null;

  const opener = setlist[0];
  const closer = setlist[setlist.length - 1];
  const encores = setlist.slice(-3).filter((_, i, arr) => i < arr.length - 1);

  const everyNight   = setlist.filter(s => (s.probability ?? 0) >= 90);
  const mostNights   = setlist.filter(s => (s.probability ?? 0) >= 75 && (s.probability ?? 0) < 90);
  const avgProb      = Math.round(setlist.reduce((a, s) => a + (s.probability ?? 70), 0) / setlist.length);
  const consistency  = avgProb >= 85 ? "Very consistent" : avgProb >= 70 ? "Mostly consistent" : "Variable setlist";

  return {
    opener:       (opener.probability ?? 0) >= 70 ? opener.title : null,
    closer:       (closer.probability ?? 0) >= 65 ? closer.title : null,
    everyNight:   everyNight.length,
    mostNights:   mostNights.length,
    consistency,
    avgProb,
    encoreGuess:  encores.length > 0 && (encores[0].probability ?? 0) >= 70 ? encores[0].title : null,
  };
}

export default function Results() {
  const { searchResult } = useSearchContext();
  const { visitedIds, preppedIds, concertIQ, resetPrep } = usePrep();
  const [, setLocation] = useLocation();
  const [showShareCard, setShowShareCard] = useState(false);

  // Read emergency mode from sessionStorage (set by Home.tsx)
  const [emergencyMode] = useState(() => {
    const v = sessionStorage.getItem("ciq_emergency") === "1";
    if (v) sessionStorage.removeItem("ciq_emergency"); // consume once
    return v;
  });
  const [crashCourseOpen, setCrashCourseOpen] = useState(emergencyMode);

  useEffect(() => { if (!searchResult) setLocation("/"); }, [searchResult, setLocation]);
  if (!searchResult) return null;

  const { artist, setlist, moodArc, upcomingShows = [] } = searchResult;
  const total      = setlist.length;
  const score      = concertIQ(total);
  const visited    = setlist.filter(s => visitedIds.has(s.trackId)).length;
  const prepped    = setlist.filter(s => preppedIds.has(s.trackId)).length;
  const mustKnowN  = setlist.filter(s => s.mustKnow).length;
  const avgEnergy  = total ? Math.round(setlist.reduce((s, t) => s + t.energy, 0) / total) : 0;
  const firstShowRaw = upcomingShows[0]?.rawDate ?? artist.nextShow?.rawDate;
  const days = daysUntil(firstShowRaw);
  const tourPatterns = getTourPatterns(setlist);

  // Crash course: must-know first, then sorted by probability desc
  const crashCourseList = [...setlist]
    .filter(s => !preppedIds.has(s.trackId))
    .sort((a, b) => {
      if (a.mustKnow && !b.mustKnow) return -1;
      if (!a.mustKnow && b.mustKnow) return 1;
      return (b.probability ?? 0) - (a.probability ?? 0);
    })
    .slice(0, 8);

  const partners = [
    { name: "Musixmatch" as const, desc: "Global track matching and real-time synchronized lyrics." },
    { name: "JamBase" as const,    desc: "Live event discovery and past concert setlist aggregation." },
    { name: "Cyanite" as const,    desc: "AI mood and energy analysis of full audio profiles." },
    { name: "Songstats" as const,  desc: "Real-time streaming metrics and track popularity signals." },
    { name: "ElevenLabs" as const, desc: "High-fidelity AI voice generation for audio briefings." },
    { name: "LALAL" as const,      desc: "Next-gen stem separation for isolated vocal practice." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">

      {showShareCard && (
        <ScoreShareCard
          artistName={artist.name}
          score={score}
          prepped={prepped}
          total={total}
          onClose={() => setShowShareCard(false)}
        />
      )}

      {/* Sticky nav */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/[0.06]"
        style={{ background: "rgba(8,8,16,0.9)" }}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/"
            className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4" /> New Search
          </Link>
          <span className="font-display text-xl tracking-wider gradient-text">ConcertIQ</span>
          {emergencyMode && (
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded-full"
              style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444" }}>
              🚨 Emergency Prep
            </span>
          )}
          {!emergencyMode && score >= 100 && (
            <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "#39FF14" }}>🎸 Superfan</span>
          )}
        </div>
      </header>

      {/* Emergency Crash Course Banner */}
      {emergencyMode && (
        <div className="border-b border-red-900/30" style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.06) 0%, rgba(245,166,35,0.04) 100%)" }}>
          <div className="container mx-auto px-4 py-4 max-w-4xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🚨</span>
                  <h2 className="font-display text-2xl" style={{ color: "#EF4444" }}>30-Minute Crash Course</h2>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Show's soon. Here's your priority order — {mustKnowN} must-knows first, then by likelihood.
                  Prep these {Math.min(8, crashCourseList.length)} and you'll know the songs that matter most.
                </p>
              </div>
              <button
                onClick={() => setCrashCourseOpen(o => !o)}
                className="shrink-0 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444" }}>
                {crashCourseOpen ? "Hide ↑" : "Show ↓"}
              </button>
            </div>

            {crashCourseOpen && (
              <div className="mt-4 space-y-2">
                {crashCourseList.map((song, i) => (
                  <Link key={song.trackId} href={`/song/${song.trackId}`}>
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 transition-all hover:scale-[1.005]"
                      style={{
                        background: song.mustKnow ? "rgba(245,166,35,0.07)" : "rgba(255,255,255,0.03)",
                        border: song.mustKnow ? "1px solid rgba(245,166,35,0.25)" : "1px solid rgba(255,255,255,0.08)",
                      }}>
                      <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-mono text-[11px] font-bold"
                        style={{
                          background: song.mustKnow ? "rgba(245,166,35,0.2)" : "rgba(255,255,255,0.06)",
                          color: song.mustKnow ? "#F5A623" : "rgba(255,255,255,0.4)",
                          border: song.mustKnow ? "1px solid rgba(245,166,35,0.4)" : "1px solid rgba(255,255,255,0.1)",
                        }}>
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-display text-lg text-white truncate block">{song.title}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {song.mustKnow && (
                          <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(245,166,35,0.12)", border: "1px solid rgba(245,166,35,0.3)", color: "#F5A623" }}>
                            🔥 Must Know
                          </span>
                        )}
                        {song.probability && (
                          <span className="font-mono text-[9px] text-muted-foreground/60">{Math.round(song.probability)}% likely</span>
                        )}
                        <span className="font-mono text-[10px]" style={{ color: "#8B5CF6" }}>Prep →</span>
                      </div>
                    </div>
                  </Link>
                ))}
                {crashCourseList.length === 0 && (
                  <div className="rounded-xl px-4 py-4 text-center font-mono text-sm" style={{ color: "#39FF14" }}>
                    🎸 You've prepped all the priority songs. Concert ready!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Artist Hero */}
      <div className="relative overflow-hidden border-b border-white/[0.06]"
        style={{ background: "linear-gradient(135deg, #070710 0%, #0e0a1a 50%, #070b14 100%)" }}>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-[300px] h-[200%]"
            style={{ left: "60%", top: "-50%", background: "linear-gradient(180deg, rgba(245,166,35,0.1) 0%, transparent 60%)", clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)" }} />
          <div className="absolute w-[200px] h-[200%]"
            style={{ left: "20%", top: "-50%", background: "linear-gradient(180deg, rgba(139,92,246,0.08) 0%, transparent 60%)", clipPath: "polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%)" }} />
        </div>

        <div className="relative container mx-auto px-4 py-10 max-w-4xl">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">

            {artist.image ? (
              <img src={artist.image} alt={artist.name}
                className="w-24 h-24 rounded-2xl object-cover shrink-0 shadow-xl ring-1 ring-white/10" />
            ) : (
              <div className="w-24 h-24 rounded-2xl shrink-0 flex items-center justify-center shadow-xl ring-1 ring-primary/20"
                style={{ background: "linear-gradient(135deg, #1a0a2e, #16213e)" }}>
                <span className="font-display text-5xl gradient-text">{artist.name[0]}</span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              {artist.genre && (
                <span className="inline-block font-mono text-[10px] uppercase tracking-[0.25em] text-primary mb-2 px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(245,166,35,0.12)", border: "1px solid rgba(245,166,35,0.25)" }}>
                  {artist.genre}
                </span>
              )}
              <h1 className="font-display text-5xl md:text-7xl leading-none mb-3 text-white neon-amber">
                {artist.name}
              </h1>
              {artist.nextShow && (
                <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground px-3 py-1.5 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <Calendar className="w-3 h-3" />
                  {artist.nextShow.date}
                  {artist.nextShow.venue && <>
                    <span className="text-white/20">·</span>
                    <MapPin className="w-3 h-3" />
                    {artist.nextShow.venue}{artist.nextShow.city && `, ${artist.nextShow.city}`}
                  </>}
                </div>
              )}
            </div>
          </div>

          {/* Concert countdown */}
          {days !== null && (
            <div className="mt-6 rounded-2xl px-5 py-4 flex items-center gap-4"
              style={{
                background: days <= 3 ? "rgba(239,68,68,0.08)" : days <= 14 ? "rgba(245,166,35,0.08)" : "rgba(139,92,246,0.07)",
                border: `1px solid ${days <= 3 ? "rgba(239,68,68,0.25)" : days <= 14 ? "rgba(245,166,35,0.25)" : "rgba(139,92,246,0.2)"}`,
              }}>
              <div className="text-center shrink-0 min-w-[64px]">
                <div className="font-display text-4xl leading-none"
                  style={{ color: days <= 3 ? "#EF4444" : days <= 14 ? "#F5A623" : "#8B5CF6" }}>
                  {days === 0 ? "🎸" : days}
                </div>
                {days > 0 && <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1">days</div>}
              </div>
              <div>
                <p className="font-display text-lg text-white">
                  {days === 0 ? "Show is tonight. You're in." : days === 1 ? "Show is tomorrow. Know your Must Knows." : `${days} days to prep ${mustKnowN} must-know songs.`}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60 mt-0.5 flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" /> Concert countdown
                </p>
              </div>
            </div>
          )}

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { label: "Predicted Tracks", value: String(total),      icon: "🎵" },
              { label: "Must Know",        value: String(mustKnowN),  icon: "🔥" },
              { label: "Avg Energy",       value: `${avgEnergy}/100`, icon: "⚡" },
            ].map(({ label, value, icon }) => (
              <div key={label} className="rounded-xl px-4 py-3 text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="text-base mb-1">{icon}</div>
                <div className="font-display text-xl text-white">{value}</div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs defaultValue="setlist" className="w-full">
          <TabsList
            className="w-full grid grid-cols-5 mb-8 h-11 p-1 rounded-xl"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            {[
              { value: "setlist",     label: "Setlist"     },
              { value: "mood",        label: "Energy Arc"  },
              { value: "tour",        label: "Tour Dates"  },
              { value: "leaderboard", label: "Leaderboard" },
              { value: "intel",       label: "Intelligence"},
            ].map(({ value, label }) => (
              <TabsTrigger key={value} value={value}
                className="font-mono uppercase tracking-wider text-[10px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ── SETLIST TAB ─────────────────────────────── */}
          <TabsContent value="setlist" className="space-y-4">

            <PrepScoreRing
              score={score}
              total={total}
              visited={visited}
              prepped={prepped}
              onReset={resetPrep}
              artistName={artist.name}
              onShareClick={() => setShowShareCard(true)}
            />

            {/* Tour Pattern Intel Strip */}
            {tourPatterns && (
              <div className="rounded-xl px-4 py-3 overflow-x-auto"
                style={{ background: "rgba(139,92,246,0.05)", border: "1px solid rgba(139,92,246,0.15)" }}>
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: "#8B5CF6" }}>
                    🎯 Tour Patterns
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground/40">— based on {total} predicted tracks</span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                  {tourPatterns.opener && (
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[9px] text-muted-foreground/50 uppercase tracking-wider">Opens with</span>
                      <span className="font-mono text-[10px] text-white">"{tourPatterns.opener}"</span>
                    </div>
                  )}
                  {tourPatterns.closer && (
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[9px] text-muted-foreground/50 uppercase tracking-wider">Closes with</span>
                      <span className="font-mono text-[10px] text-white">"{tourPatterns.closer}"</span>
                    </div>
                  )}
                  {tourPatterns.encoreGuess && (
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[9px] text-muted-foreground/50 uppercase tracking-wider">Pre-closer</span>
                      <span className="font-mono text-[10px] text-white">"{tourPatterns.encoreGuess}"</span>
                    </div>
                  )}
                  {tourPatterns.everyNight > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#39FF14", flexShrink: 0 }} />
                      <span className="font-mono text-[10px]" style={{ color: "#39FF14" }}>
                        {tourPatterns.everyNight} songs every night
                      </span>
                    </div>
                  )}
                  {tourPatterns.mostNights > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#F5A623", flexShrink: 0 }} />
                      <span className="font-mono text-[10px]" style={{ color: "#F5A623" }}>
                        {tourPatterns.mostNights} most nights
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[9px] text-muted-foreground/50 uppercase tracking-wider">Setlist</span>
                    <span className="font-mono text-[10px] text-white">{tourPatterns.consistency}</span>
                  </div>
                </div>
              </div>
            )}

            {mustKnowN > 0 && (
              <div className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{ background: "rgba(245,166,35,0.06)", border: "1px solid rgba(245,166,35,0.15)" }}>
                <span className="text-xl">🔥</span>
                <p className="font-mono text-[11px] text-muted-foreground">
                  <span className="text-primary font-semibold">{mustKnowN} Must Know tracks</span> — highest-probability songs.
                  {" "}Learn these first. They'll definitely play them.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between py-1">
              <h2 className="font-display text-2xl">Predicted Run of Show</h2>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {total} tracks
              </span>
            </div>

            <div className="space-y-2">
              {setlist.map((song, i) => (
                <SetlistCard key={song.trackId || i} song={song} index={i} total={total} />
              ))}
            </div>

            <div className="pt-8 flex justify-center border-t border-white/[0.06] mt-8">
              <Link href="/cheat">
                <Button size="lg" className="font-display tracking-wider text-lg px-10">
                  <Printer className="w-5 h-5 mr-2" />
                  Generate Cheat Sheet
                </Button>
              </Link>
            </div>
          </TabsContent>

          {/* ── MOOD ARC TAB ─────────────────────────────── */}
          <TabsContent value="mood">
            <div className="rounded-2xl p-6 shadow-lg"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <MoodArcChart data={moodArc} />
            </div>
          </TabsContent>

          {/* ── TOUR DATES TAB ─────────────────────────────── */}
          <TabsContent value="tour">
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl">Upcoming Shows</h2>
                {upcomingShows.length > 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    {upcomingShows.length} dates
                  </span>
                )}
              </div>

              {upcomingShows.length > 0 ? upcomingShows.map((show, i) => {
                const d = daysUntil(show.rawDate);
                return (
                  <div key={i} className="flex items-center gap-4 rounded-xl px-5 py-4 transition-all"
                    style={{
                      background: i === 0 ? "rgba(245,166,35,0.06)" : "rgba(255,255,255,0.03)",
                      border: i === 0 ? "1px solid rgba(245,166,35,0.2)" : "1px solid rgba(255,255,255,0.07)",
                    }}>
                    <div className="shrink-0 text-center w-14">
                      {show.rawDate ? (
                        <>
                          <div className="font-display text-2xl leading-none text-white">{new Date(show.rawDate).getDate()}</div>
                          <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">{new Date(show.rawDate).toLocaleString("en-US", { month: "short" })}</div>
                        </>
                      ) : <div className="font-mono text-xs text-muted-foreground">TBD</div>}
                    </div>
                    <div className="w-px self-stretch bg-white/[0.07]" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-lg text-white truncate">{show.venue || "TBA"}</p>
                      <p className="font-mono text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-2.5 h-2.5" />
                        {[show.city, show.country].filter(Boolean).join(", ") || "Venue TBA"}
                      </p>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-1.5">
                      {d !== null && (
                        d === 0
                          ? <span className="font-mono text-xs uppercase tracking-wider px-2 py-1 rounded-full" style={{ background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", color: "#22c55e" }}>Tonight</span>
                          : <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">in {d}d</span>
                      )}
                      {show.ticketUrl ? (
                        <button
                          onClick={() => window.open(show.ticketUrl, "_blank", "noopener")}
                          className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full transition-all hover:opacity-80"
                          style={{ background: "rgba(245,166,35,0.15)", border: "1px solid rgba(245,166,35,0.35)", color: "#F5A623" }}>
                          Tickets →
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              }) : (
                <div className="rounded-2xl p-8 text-center space-y-5"
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)" }}>
                  <div className="text-4xl">🎪</div>
                  <div>
                    <p className="font-display text-xl text-white mb-1">No Upcoming Shows Found</p>
                    <p className="font-mono text-[11px] text-muted-foreground leading-relaxed max-w-xs mx-auto">
                      {artist.name}'s tour dates may sell through exclusive ticketing partners not in our database.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                    {[
                      { label: "Songkick",    url: `https://www.songkick.com/search?query=${encodeURIComponent(artist.name)}&type=artists` },
                      { label: "Bandsintown", url: `https://www.bandsintown.com/a/${encodeURIComponent(artist.name.toLowerCase().replace(/ /g,"-"))}` },
                      { label: "Ticketmaster",url: `https://www.ticketmaster.com/search?q=${encodeURIComponent(artist.name)}` },
                    ].map(({ label, url }) => (
                      <button key={label}
                        onClick={() => window.open(url, "_blank", "noopener")}
                        className="font-mono text-[10px] uppercase tracking-wider px-4 py-2 rounded-xl transition-all hover:opacity-80"
                        style={{ background: "rgba(245,166,35,0.1)", border: "1px solid rgba(245,166,35,0.25)", color: "#F5A623" }}>
                        {label} →
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* ── LEADERBOARD TAB ─────────────────────────────── */}
          <TabsContent value="leaderboard">
            <LeaderboardTab artistName={artist.name} currentScore={score} />
          </TabsContent>

          {/* ── INTELLIGENCE TAB ─────────────────────────────── */}
          <TabsContent value="intel">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {partners.map(p => (
                <div key={p.name} className="rounded-xl p-5 hover:scale-[1.01] transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="mb-3"><PartnerBadge partner={p.name} /></div>
                  <h3 className="font-display text-xl mb-1.5">{p.name}</h3>
                  <p className="text-sm text-muted-foreground font-sans leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
