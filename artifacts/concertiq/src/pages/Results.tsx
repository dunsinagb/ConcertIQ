import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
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
    if (!searchResult) {
      setLocation("/");
    }
  }, [searchResult, setLocation]);

  if (!searchResult) return null;

  const { artist, setlist, moodArc } = searchResult;

  const partners = [
    { name: "Musixmatch", desc: "Global track matching and synchronized lyrics integration." },
    { name: "JamBase", desc: "Live event discovery and past concert setlist aggregation." },
    { name: "Cyanite", desc: "AI-driven mood and energy analysis of audio profiles." },
    { name: "Songstats", desc: "Real-time streaming metrics and track popularity data." },
    { name: "ElevenLabs", desc: "High-fidelity AI voice generation for audio briefings." },
    { name: "LALAL", desc: "Next-gen stem separation for isolated vocal practice." },
  ] as const;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="border-b border-border bg-card/50 sticky top-0 z-50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-sm uppercase">
            <ArrowLeft className="w-4 h-4" /> New Search
          </Link>
          <div className="font-display text-2xl text-primary tracking-wider">
            ConcertIQ
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Artist Profile Header */}
        <div className="mb-10 text-center sm:text-left flex flex-col sm:flex-row gap-6 items-center sm:items-end border-b border-border pb-8">
          {artist.image ? (
            <img src={artist.image} alt={artist.name} className="w-32 h-32 rounded-xl object-cover border border-border shadow-xl" />
          ) : (
            <div className="w-32 h-32 rounded-xl bg-secondary border border-border flex items-center justify-center shadow-xl">
              <span className="font-display text-4xl text-muted-foreground">{artist.name[0]}</span>
            </div>
          )}
          
          <div className="flex-1">
            {artist.genre && (
              <span className="text-primary font-mono text-xs uppercase tracking-widest">{artist.genre}</span>
            )}
            <h1 className="text-5xl md:text-6xl font-display mt-1 mb-2">{artist.name}</h1>
            
            {artist.nextShow && (
              <div className="bg-secondary/50 inline-flex items-center gap-2 px-3 py-1.5 rounded text-sm font-mono text-muted-foreground border border-border">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                NEXT SHOW: {artist.nextShow.date} @ {artist.nextShow.venue}, {artist.nextShow.city}
              </div>
            )}
          </div>
        </div>

        <Tabs defaultValue="setlist" className="w-full">
          <TabsList className="w-full grid grid-cols-3 mb-8 bg-secondary/30 h-12">
            <TabsTrigger value="setlist" className="font-mono uppercase tracking-wider text-xs h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Predicted Setlist</TabsTrigger>
            <TabsTrigger value="mood" className="font-mono uppercase tracking-wider text-xs h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Mood Arc</TabsTrigger>
            <TabsTrigger value="partners" className="font-mono uppercase tracking-wider text-xs h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Intelligence</TabsTrigger>
          </TabsList>

          <TabsContent value="setlist" className="space-y-6">
            <div className="flex justify-between items-end mb-4">
              <h2 className="font-display text-2xl">Predicted Run of Show</h2>
              <div className="text-xs font-mono text-muted-foreground uppercase">{setlist.length} Tracks</div>
            </div>
            
            <div className="space-y-3">
              {setlist.map((song, i) => (
                <SetlistCard key={song.trackId || i} song={song} index={i} />
              ))}
            </div>

            <div className="pt-8 flex justify-center border-t border-border mt-8">
              <Link href="/cheat">
                <Button size="lg" className="font-display tracking-wider text-lg px-8">
                  <Printer className="w-5 h-5 mr-2" />
                  Generate Cheat Sheet
                </Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="mood">
            <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
              <MoodArcChart data={moodArc} />
            </div>
          </TabsContent>

          <TabsContent value="partners">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partners.map(p => (
                <div key={p.name} className="bg-card border border-border p-6 rounded-xl hover:bg-secondary/30 transition-colors">
                  <div className="mb-4">
                    <PartnerBadge partner={p.name} />
                  </div>
                  <h3 className="font-display text-xl mb-2">{p.name}</h3>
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
