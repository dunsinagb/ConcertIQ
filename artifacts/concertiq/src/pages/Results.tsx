import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Printer, MapPin, Calendar, Radio } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SetlistCard } from "@/components/SetlistCard";
import { MoodArcChart } from "@/components/MoodArcChart";
import { PartnerBadge } from "@/components/PartnerBadge";

export default function Results() {
  const { searchResult } = useSearchContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!searchResult) setLocation("/");
  }, [searchResult, setLocation]);

  if (!searchResult) return null;

  const { artist, setlist, moodArc } = searchResult;

  const avgEnergy = setlist.length
    ? Math.round(setlist.reduce((s, t) => s + t.energy, 0) / setlist.length)
    : 0;

  const partners = [
    { name: "Musixmatch" as const, desc: "Global track matching and synchronized lyrics integration." },
    { name: "JamBase" as const, desc: "Live event discovery and past concert setlist aggregation." },
    { name: "Cyanite" as const, desc: "AI-driven mood and energy analysis of audio profiles." },
    { name: "Songstats" as const, desc: "Real-time streaming metrics and track popularity data." },
    { name: "ElevenLabs" as const, desc: "High-fidelity AI voice generation for audio briefings." },
    { name: "LALAL" as const, desc: "Next-gen stem separation for isolated vocal practice." },
  ];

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

        {/* Background glow orbs */}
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
              {artist.nextShow && (
                <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground px-3 py-1.5 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <Calendar className="w-3 h-3" />
                  {artist.nextShow.date}
                  {artist.nextShow.venue && <><span className="text-white/20">·</span><MapPin className="w-3 h-3" />{artist.nextShow.venue}{artist.nextShow.city && `, ${artist.nextShow.city}`}</>}
                </div>
              )}
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-3 mt-8">
            {[
              { label: "Predicted Tracks", value: String(setlist.length), icon: <Radio className="w-3.5 h-3.5" /> },
              { label: "Avg Energy", value: `${avgEnergy}/100`, icon: <span className="text-xs">⚡</span> },
              { label: "Intelligence Sources", value: "6 APIs", icon: <span className="text-xs">🔗</span> },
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
          <TabsList className="w-full grid grid-cols-3 mb-8 h-11 p-1 rounded-xl"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            {[
              { value: "setlist", label: "Predicted Setlist" },
              { value: "mood", label: "Mood Arc" },
              { value: "partners", label: "Intelligence" },
            ].map(({ value, label }) => (
              <TabsTrigger key={value} value={value}
                className="font-mono uppercase tracking-wider text-[10px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="setlist" className="space-y-3">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl">Predicted Run of Show</h2>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {setlist.length} tracks
              </span>
            </div>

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

          <TabsContent value="mood">
            <div className="rounded-2xl p-6 shadow-lg"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <MoodArcChart data={moodArc} />
            </div>
          </TabsContent>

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
