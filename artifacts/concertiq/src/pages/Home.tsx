import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerBadge } from "@/components/PartnerBadge";
import { LoadingSequence } from "@/components/LoadingSequence";
import { useSearchArtist } from "@workspace/api-client-react";
import { useSearchContext } from "@/context/SearchContext";
import { useToast } from "@/hooks/use-toast";

const ARTISTS = [
  { name: "Taylor Swift",    emoji: "🌟" },
  { name: "Billie Eilish",   emoji: "🖤" },
  { name: "The Weeknd",      emoji: "🌙" },
  { name: "Kendrick Lamar",  emoji: "🎤" },
  { name: "Coldplay",        emoji: "💛" },
  { name: "Arctic Monkeys",  emoji: "🎸" },
  { name: "Olivia Rodrigo",  emoji: "💔" },
  { name: "Harry Styles",    emoji: "🌈" },
  { name: "Bad Bunny",       emoji: "🐰" },
  { name: "Radiohead",       emoji: "👁" },
];

export default function Home() {
  const [artist, setArtist] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDrop, setShowDrop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [fetching, setFetching] = useState(false);
  const [, setLocation] = useLocation();
  const { setSearchResult } = useSearchContext();
  const searchArtist = useSearchArtist();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); setShowDrop(false); return; }
    setFetching(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/suggest?q=${encodeURIComponent(q)}`);
      const data = await res.json() as { artists: string[] };
      setSuggestions(data.artists || []);
      setShowDrop((data.artists || []).length > 0);
      setActiveIdx(-1);
    } catch {
      setSuggestions([]);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(artist), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [artist, fetchSuggestions]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDrop(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const pickSuggestion = (name: string) => {
    setArtist(name);
    setShowDrop(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDrop || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      pickSuggestion(suggestions[activeIdx]);
    } else if (e.key === "Escape") {
      setShowDrop(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const name = activeIdx >= 0 && suggestions[activeIdx] ? suggestions[activeIdx] : artist;
    if (!name.trim()) return;
    setShowDrop(false);
    searchArtist.mutate(
      { data: { artist: name.trim() } },
      {
        onSuccess: (data) => { setSearchResult(data); setTimeout(() => setLocation("/results"), 500); },
        onError: () => toast({ title: "Search Failed", description: "Could not find artist or predict setlist.", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">

      {/* Animated concert-light orbs */}
      <div className="orb-1 absolute rounded-full pointer-events-none"
        style={{ width: 700, height: 700, background: "radial-gradient(circle, #F5A623 0%, transparent 70%)", opacity: 0.07, filter: "blur(80px)", top: "30%", left: "45%", transform: "translate(-50%,-50%)" }} />
      <div className="orb-2 absolute rounded-full pointer-events-none"
        style={{ width: 600, height: 600, background: "radial-gradient(circle, #8B5CF6 0%, transparent 70%)", opacity: 0.06, filter: "blur(100px)", top: "65%", left: "70%", transform: "translate(-50%,-50%)" }} />
      <div className="orb-3 absolute rounded-full pointer-events-none"
        style={{ width: 500, height: 500, background: "radial-gradient(circle, #06B6D4 0%, transparent 70%)", opacity: 0.05, filter: "blur(90px)", top: "75%", left: "20%", transform: "translate(-50%,-50%)" }} />

      {/* Subtle grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="z-10 w-full max-w-2xl text-center space-y-10">

        {/* Logo */}
        <div className="space-y-2">
          <div className="inline-flex items-baseline gap-0">
            <span className="font-display text-[86px] md:text-[104px] leading-none text-white tracking-wider drop-shadow-[0_2px_40px_rgba(0,0,0,0.8)]">
              CONCERT
            </span>
            <span className="font-display text-[86px] md:text-[104px] leading-none tracking-wider gradient-text drop-shadow-[0_0_30px_rgba(245,166,35,0.4)]">
              IQ
            </span>
          </div>
          <p className="text-muted-foreground font-mono tracking-[0.3em] uppercase text-xs">
            The Backstage Pass You Never Had
          </p>
        </div>

        {!searchArtist.isPending ? (
          <div className="space-y-8">
            {/* Search bar with autocomplete */}
            <form onSubmit={handleSearch}>
              <div ref={containerRef} className="relative max-w-xl mx-auto group">
                {/* Glow ring */}
                <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-primary/30 via-purple-500/20 to-primary/30 opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300 pointer-events-none" />

                {/* Input */}
                <div className="relative flex items-center bg-card border border-white/10 rounded-xl overflow-visible group-focus-within:border-primary/40 transition-colors shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
                  style={{ borderRadius: showDrop ? "0.75rem 0.75rem 0 0" : undefined }}>
                  <Search className="absolute left-5 text-muted-foreground w-5 h-5 pointer-events-none" />
                  {fetching && <Loader2 className="absolute right-32 w-4 h-4 text-muted-foreground/50 animate-spin" />}
                  <input
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => suggestions.length > 0 && setShowDrop(true)}
                    placeholder="Enter an artist name..."
                    autoComplete="off"
                    className="flex-1 h-16 pl-14 pr-4 bg-transparent text-xl font-display tracking-wide placeholder:font-sans placeholder:text-muted-foreground/50 placeholder:text-base placeholder:tracking-normal text-foreground outline-none"
                  />
                  <Button type="submit" className="m-2 h-12 px-8 text-base font-display tracking-widest rounded-lg shrink-0">
                    PREP
                  </Button>
                </div>

                {/* Dropdown */}
                {showDrop && suggestions.length > 0 && (
                  <div
                    className="absolute left-0 right-0 top-full z-50 overflow-hidden"
                    style={{
                      background: "#0e0e1c",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderTop: "1px solid rgba(245,166,35,0.2)",
                      borderRadius: "0 0 0.75rem 0.75rem",
                      boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
                    }}
                  >
                    {suggestions.map((name, i) => (
                      <button
                        key={name}
                        type="button"
                        onMouseDown={(e) => { e.preventDefault(); pickSuggestion(name); }}
                        onMouseEnter={() => setActiveIdx(i)}
                        className="w-full flex items-center gap-3 px-5 py-3 text-left transition-colors duration-100"
                        style={{
                          background: i === activeIdx ? "rgba(245,166,35,0.1)" : "transparent",
                          borderBottom: i < suggestions.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                        }}
                      >
                        <Search className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                        <span
                          className="font-sans text-sm"
                          style={{ color: i === activeIdx ? "#F5A623" : "rgba(255,255,255,0.8)" }}
                        >
                          {name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </form>

            {/* Artist chips */}
            <div>
              <p className="text-[10px] text-muted-foreground/60 font-mono uppercase tracking-[0.25em] mb-4">
                — trending tonight —
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {ARTISTS.map(({ name, emoji }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => { setArtist(name); setShowDrop(false); }}
                    className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-sans bg-white/[0.04] border border-white/[0.08] text-muted-foreground hover:text-white hover:border-primary/40 hover:bg-primary/[0.08] transition-all duration-200 hover:shadow-[0_0_12px_rgba(245,166,35,0.15)]"
                  >
                    <span className="text-xs">{emoji}</span>
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {/* Partner badges */}
            <div className="pt-4 border-t border-white/[0.06]">
              <p className="text-[10px] text-muted-foreground/40 font-mono uppercase tracking-[0.25em] mb-4">
                Powered by Musicathon Intelligence
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 opacity-50 hover:opacity-100 transition-opacity duration-300">
                <PartnerBadge partner="Musixmatch" />
                <PartnerBadge partner="JamBase" />
                <PartnerBadge partner="Cyanite" />
                <PartnerBadge partner="Songstats" />
                <PartnerBadge partner="ElevenLabs" />
                <PartnerBadge partner="LALAL" />
              </div>
            </div>
          </div>
        ) : (
          <LoadingSequence />
        )}
      </div>
    </div>
  );
}
