import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Printer, MapPin, Calendar, Radio, Clock, ExternalLink } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SetlistCard } from "@/components/SetlistCard";
import { MoodArcChart } from "@/components/MoodArcChart";
import { PartnerBadge } from "@/components/PartnerBadge";

function daysUntil(rawDate?: string | null): number | null {
  if (!rawDate) return null;
  const show = new Date(rawDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  show.setHours(0, 0, 0, 0);
  const diff = Math.round((show.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff : null;
}

export default function Results() {
  const { searchResult } = useSearchContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!searchResult) setLocation("/");
  }, [searchResult, setLocation]);

  if (!searchResult) return null;

  const { artist, setlist, moodArc, upcomingShows = [] } = searchResult;

  const avgEnergy = setlist.length
    ? Math.round(setlist.reduce((s, t) => s + t.energy, 0) / setlist.length)
    : 0;

  const mustKnowCount = setlist.filter(s => s.mustKnow).length;

  // Use rawDate from upcomingShows[0] for countdown, or nextShow
  const firstShowRaw = upcomingShows[0]?.rawDate ?? artist.nextShow?.rawDate;
  const days = daysUntil(firstShowRaw);

  const partners = [
    { name: "Musixmatch" as const, desc: "Global track matching and synchronized lyrics integration." },
    { name: "JamBase" as const, desc: "Live event discovery and past concert setlist aggregation." },
    { name: "Cyanite" as const, desc: "AI-driven mood and energy analysis of audio profiles." },
    { name: "Songstats" as const, desc: "Real-time streaming metrics and track popularity data." },
    { name: "ElevenLabs" as const, desc: "High-fidelity AI voice generation for audio briefings." },
    { name: "LALAL" as const, desc: "Next-gen stem separation for isolated vocal practice." },
  ];

  const hasTourDates = upcomingShows.length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">

      {/* Sticky nav */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/[0.06]"
        style={{ background: "rgba(8,8,16,0.85)" }}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4" /> New Search
          </Link>
          <span className="font-display text-xl tracking-wider gradient-text">ConcertIQ</span>
        </div>
      </header>

      {/* Artist Hero */}
      <div className="relative overflow-hidden border-b border-white/[0.06]"
        style={{ background: "linear-gradient(135deg, #0a0a18 0%, #110d1a 50%, #0a0f18 100%)" }}>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-[600px] h-[600px] rounded-full opacity-[0.08]"
            style={{ background: "radial-gradient(circle, #F5A623, transparent 70%)", filter: "blur(80px)", top: "-30%", left: "60%", transform: "translate(-50%,-50%)" }} />
          <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.06]"
            style={{ background: "radial-gradient(circle, #8B5CF6, transparent 70%)", filter: "blur(60px)", top: "80%", left: "10%", transform: "translate(-50%,-50%)" }} />
        </div>

        <div className="relative container mx-auto px-4 py-10 max-w-4xl">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
            {/* Avatar */}
            {artist.image ? (
              <img src={artist.image} alt={artist.name}
                className="w-24 h-24 rounded-2xl object-cover shrink-0 shadow-xl ring-1 ring-white/10" />
            ) : (
              <div className="w-24 h-24 rounded-2xl shrink-0 flex items-center justify-center shadow-xl ring-1 ring-white/10"
                style={{ background: "linear-gradient(135deg, #1a1a2e, #16213e)" }}>
                <span className="font-display text-5xl text-primary/60">{artist.name[0]}</span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              {artist.genre && (
                <span className="inline-block font-mono text-[10px] uppercase tracking-[0.25em] text-primary mb-2 px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(245,166,35,0.12)", border: "1px solid rgba(245,166,35,0.25)" }}>
                  {artist.genre}
                </span>
              )}
              <h1 className="font-display text-5xl md:text-7xl leading-none mb-3 text-white">
                {artist.name}
              </h1>

              {/* Next show pill */}
              {artist.nextShow && (
                <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground px-3 py-1.5 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <Calendar className="w-3 h-3" />
                  {artist.nextShow.date}
                  {artist.nextShow.venue && (
                    <>
                      <span className="text-white/20">·</span>
                      <MapPin className="w-3 h-3" />
                      {artist.nextShow.venue}{artist.nextShow.city && `, ${artist.nextShow.city}`}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Concert countdown banner */}
          {days !== null && (
            <div className="mt-6 rounded-2xl px-5 py-4 flex items-center gap-4"
              style={{
                background: days <= 3
                  ? "rgba(239,68,68,0.08)"
                  : days <= 14
                    ? "rgba(245,166,35,0.08)"
                    : "rgba(139,92,246,0.08)",
                border: `1px solid ${days <= 3 ? "rgba(239,68,68,0.25)" : days <= 14 ? "rgba(245,166,35,0.25)" : "rgba(139,92,246,0.2)"}`,
              }}>
              <div className="text-center shrink-0 min-w-[64px]">
                <div className="font-display text-4xl leading-none"
                  style={{ color: days <= 3 ? "#EF4444" : days <= 14 ? "#F5A623" : "#8B5CF6" }}>
                  {days === 0 ? "🎸" : days}
                </div>
                {days > 0 && (
                  <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1">
                    {days === 1 ? "day" : "days"}
                  </div>
                )}
              </div>
              <div>
                <p className="font-display text-base text-white">
                  {days === 0
                    ? "Show is tonight — you're ready!"
                    : days === 1
                      ? "Show is tomorrow. Know your Must Knows."
                      : days <= 7
                        ? `${days} days to learn ${mustKnowCount} must-know songs.`
                        : `${days} days to prep. Start with the Must Knows.`}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">
                  <Clock className="w-2.5 h-2.5 inline mr-1" />
                  Concert countdown
                </p>
              </div>
            </div>
          )}

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { label: "Predicted Tracks", value: String(setlist.length), icon: <Radio className="w-3.5 h-3.5" /> },
              { label: "Must Know", value: String(mustKnowCount), icon: <span className="text-xs">🔥</span> },
              { label: "Avg Energy", value: `${avgEnergy}/100`, icon: <span className="text-xs">⚡</span> },
            ].map(({ label, value, icon }) => (
              <div key={label} className="rounded-xl px-4 py-3 text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center justify-center gap-1.5 text-primary mb-1">{icon}</div>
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
            className={`w-full grid mb-8 h-11 p-1 rounded-xl ${hasTourDates ? "grid-cols-4" : "grid-cols-3"}`}
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            {[
              { value: "setlist", label: "Predicted Setlist" },
              { value: "mood", label: "Mood Arc" },
              ...(hasTourDates ? [{ value: "tour", label: "Tour Dates" }] : []),
              { value: "partners", label: "Intelligence" },
            ].map(({ value, label }) => (
              <TabsTrigger key={value} value={value}
                className="font-mono uppercase tracking-wider text-[10px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* SETLIST TAB */}
          <TabsContent value="setlist" className="space-y-3">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl">Predicted Run of Show</h2>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {setlist.length} tracks
              </span>
            </div>

            {/* Must Know explainer */}
            {mustKnowCount > 0 && (
              <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-3"
                style={{ background: "rgba(245,166,35,0.06)", border: "1px solid rgba(245,166,35,0.15)" }}>
                <span className="text-lg">🔥</span>
                <p className="font-mono text-[11px] text-muted-foreground">
                  <span className="text-primary font-semibold">{mustKnowCount} Must Know songs</span> — highest probability tracks. Learn these first.
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              {setlist.map((song, i) => (
                <SetlistCard key={song.trackId || i} song={song} index={i} />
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

          {/* MOOD ARC TAB */}
          <TabsContent value="mood">
            <div className="rounded-2xl p-6 shadow-lg"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <MoodArcChart data={moodArc} />
            </div>
          </TabsContent>

          {/* TOUR DATES TAB */}
          {hasTourDates && (
            <TabsContent value="tour">
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-2xl">Upcoming Shows</h2>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    {upcomingShows.length} dates
                  </span>
                </div>

                {upcomingShows.map((show, i) => {
                  const d = daysUntil(show.rawDate);
                  const isNext = i === 0;
                  return (
                    <div key={i}
                      className="flex items-center gap-4 rounded-xl px-5 py-4 transition-all duration-200"
                      style={{
                        background: isNext ? "rgba(245,166,35,0.06)" : "rgba(255,255,255,0.03)",
                        border: isNext ? "1px solid rgba(245,166,35,0.2)" : "1px solid rgba(255,255,255,0.07)",
                      }}>
                      {/* Date block */}
                      <div className="shrink-0 text-center w-14">
                        {show.date ? (
                          <>
                            <div className="font-display text-2xl leading-none text-white">
                              {new Date(show.rawDate || "").getDate()}
                            </div>
                            <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                              {new Date(show.rawDate || "").toLocaleString("en-US", { month: "short" })}
                            </div>
                          </>
                        ) : (
                          <div className="font-mono text-xs text-muted-foreground">TBD</div>
                        )}
                      </div>

                      {/* Separator */}
                      <div className="w-px self-stretch bg-white/[0.07]" />

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-lg text-white truncate">{show.venue || "TBA"}</p>
                        <p className="font-mono text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-2.5 h-2.5" />
                          {[show.city, (show as any).country].filter(Boolean).join(", ") || "Venue TBA"}
                        </p>
                      </div>

                      {/* Days badge */}
                      {d !== null && (
                        <div className="shrink-0 text-right">
                          {d === 0 ? (
                            <span className="font-mono text-xs uppercase tracking-wider px-2 py-1 rounded-full"
                              style={{ background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", color: "#22c55e" }}>
                              Tonight
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                              in {d}d
                            </span>
                          )}
                          {isNext && d > 0 && (
                            <p className="font-mono text-[9px] text-primary mt-0.5">← next show</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          )}

          {/* INTELLIGENCE TAB */}
          <TabsContent value="partners">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {partners.map(p => (
                <div key={p.name} className="rounded-xl p-5 hover:scale-[1.01] transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="mb-3">
                    <PartnerBadge partner={p.name} />
                  </div>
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
