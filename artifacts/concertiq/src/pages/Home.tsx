import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, Loader2, ArrowRight, Zap } from "lucide-react";
import { useSearchArtist } from "@workspace/api-client-react";
import { useSearchContext } from "@/context/SearchContext";
import { useToast } from "@/hooks/use-toast";
import { LoadingSequence } from "@/components/LoadingSequence";

const LINEUP = [
  { name: "Taylor Swift",    color: "#FF2D78", emoji: "🌟" },
  { name: "Billie Eilish",   color: "#8B5CF6", emoji: "🖤" },
  { name: "The Weeknd",      color: "#06B6D4", emoji: "🌙" },
  { name: "Kendrick Lamar",  color: "#EF4444", emoji: "🎤" },
  { name: "Coldplay",        color: "#F5A623", emoji: "💛" },
  { name: "Arctic Monkeys",  color: "#00D4AA", emoji: "🎸" },
  { name: "Olivia Rodrigo",  color: "#FF2D78", emoji: "💔" },
  { name: "Harry Styles",    color: "#A855F7", emoji: "🌈" },
  { name: "Bad Bunny",       color: "#F5A623", emoji: "🐰" },
  { name: "Radiohead",       color: "#3B82F6", emoji: "👁" },
];

const TICKER = "PREDICT YOUR SETLIST · SYNC YOUR LYRICS · MAP THE ENERGY · OWN THE NIGHT · KNOW EVERY WORD · FEEL THE ARC · SUPERFAN MODE · ";

interface Challenge {
  artist: string;
  weekLabel: string;
  daysLeft: number;
}

export default function Home() {
  const [artist, setArtist] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDrop, setShowDrop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [fetching, setFetching] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [, setLocation] = useLocation();
  const { setSearchResult } = useSearchContext();
  const searchArtist = useSearchArtist();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch weekly challenge
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}api/challenge`)
      .then(r => r.json())
      .then((data: Challenge) => setChallenge(data))
      .catch(() => {});
  }, []);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); setShowDrop(false); return; }
    setFetching(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/suggest?q=${encodeURIComponent(q)}`);
      const data = await res.json() as { artists: string[] };
      setSuggestions(data.artists || []);
      setShowDrop((data.artists || []).length > 0);
      setActiveIdx(-1);
    } catch { setSuggestions([]); }
    finally { setFetching(false); }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(artist), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [artist, fetchSuggestions]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setShowDrop(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const pickSuggestion = (name: string) => { setArtist(name); setShowDrop(false); setSuggestions([]); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDrop || !suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === "Enter" && activeIdx >= 0) { e.preventDefault(); pickSuggestion(suggestions[activeIdx]); }
    else if (e.key === "Escape") setShowDrop(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (activeIdx >= 0 && suggestions[activeIdx]) ? suggestions[activeIdx] : artist;
    if (!name.trim()) return;
    setShowDrop(false);
    searchArtist.mutate(
      { data: { artist: name.trim() } },
      {
        onSuccess: (data) => { setSearchResult(data); setTimeout(() => setLocation("/results"), 400); },
        onError: () => toast({ title: "Search Failed", description: "Could not find artist or predict setlist.", variant: "destructive" }),
      }
    );
  };

  const handleChallengeClick = () => {
    if (!challenge) return;
    setArtist(challenge.artist);
    setShowDrop(false);
  };

  if (searchArtist.isPending) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <LoadingSequence />
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">

      {/* === SPOTLIGHT BEAMS === */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="spotlight-1 absolute"
          style={{
            left: "15%", top: "-10%",
            width: 180, height: "70vh",
            background: "linear-gradient(180deg, rgba(245,166,35,0.18) 0%, transparent 100%)",
            transformOrigin: "top center",
            clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
          }} />
        <div className="spotlight-2 absolute"
          style={{
            left: "50%", top: "-10%",
            width: 220, height: "65vh",
            background: "linear-gradient(180deg, rgba(139,92,246,0.14) 0%, transparent 100%)",
            transformOrigin: "top center",
            clipPath: "polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%)",
          }} />
        <div className="spotlight-3 absolute"
          style={{
            left: "78%", top: "-10%",
            width: 160, height: "60vh",
            background: "linear-gradient(180deg, rgba(6,182,212,0.12) 0%, transparent 100%)",
            transformOrigin: "top center",
            clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
          }} />
        <div className="absolute bottom-0 left-0 right-0 h-48"
          style={{ background: "linear-gradient(0deg, rgba(245,166,35,0.04) 0%, transparent 100%)" }} />
      </div>

      {/* === MAIN CONTENT === */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pt-12 pb-4">

        {/* Top label */}
        <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-muted-foreground/50 mb-8 flex items-center gap-3">
          <span className="w-8 h-px bg-muted-foreground/20" />
          DOORS OPEN · ALL AGES · GENERAL ADMISSION
          <span className="w-8 h-px bg-muted-foreground/20" />
        </div>

        {/* === LOGO === */}
        <div className="text-center mb-2">
          <div className="inline-flex items-baseline">
            <span className="font-display text-[88px] md:text-[120px] leading-none text-white tracking-wider neon-amber"
              style={{ textShadow: "0 0 80px rgba(245,166,35,0.2)" }}>
              CONCERT
            </span>
            <span className="font-display text-[88px] md:text-[120px] leading-none tracking-wider gradient-text"
              style={{ filter: "drop-shadow(0 0 20px rgba(245,166,35,0.4))" }}>
              IQ
            </span>
          </div>
          <p className="font-mono text-[11px] tracking-[0.45em] uppercase text-muted-foreground/60 mt-1">
            The Backstage Pass You Never Had
          </p>
        </div>

        {/* Ruled divider */}
        <div className="w-full max-w-xl mb-8 mt-6">
          <div className="ruled-divider" />
        </div>

        {/* === SEARCH BAR === */}
        <form onSubmit={handleSearch} className="w-full max-w-xl mb-6">
          <div ref={containerRef} className="relative group">

            {/* Glow ring */}
            <div className="absolute -inset-0.5 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none blur-sm"
              style={{ background: "linear-gradient(90deg, #F5A623, #FF2D78, #8B5CF6, #F5A623)", backgroundSize: "200% 100%", animation: "gradient-shift 3s linear infinite" }} />

            <div className="relative flex items-center rounded-xl overflow-visible"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: showDrop ? "0.75rem 0.75rem 0 0" : undefined,
              }}>
              <Search className="absolute left-5 w-5 h-5 text-muted-foreground/50 pointer-events-none" />
              {fetching && <Loader2 className="absolute right-32 w-4 h-4 text-muted-foreground/30 animate-spin" />}
              <input
                value={artist}
                onChange={e => setArtist(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowDrop(true)}
                placeholder="Who's playing tonight?"
                autoComplete="off"
                className="flex-1 h-[60px] pl-14 pr-4 bg-transparent font-display text-2xl tracking-wide placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-muted-foreground/40 text-foreground outline-none"
              />
              <button type="submit"
                className="m-2 h-11 px-6 rounded-lg font-display tracking-widest text-base flex items-center gap-2 transition-all duration-200 hover:gap-3"
                style={{ background: "linear-gradient(135deg, #F5A623, #FF6B35)", color: "#08080F", boxShadow: "0 0 20px rgba(245,166,35,0.3)" }}>
                SCAN <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Dropdown */}
            {showDrop && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 overflow-hidden"
                style={{
                  background: "#0c0c18",
                  border: "1px solid rgba(245,166,35,0.15)",
                  borderTop: "none",
                  borderRadius: "0 0 0.75rem 0.75rem",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.7)",
                }}>
                {suggestions.map((name, i) => (
                  <button key={name} type="button"
                    onMouseDown={e => { e.preventDefault(); pickSuggestion(name); }}
                    onMouseEnter={() => setActiveIdx(i)}
                    className="w-full flex items-center gap-3 px-5 py-3 text-left transition-colors"
                    style={{
                      background: i === activeIdx ? "rgba(245,166,35,0.08)" : "transparent",
                      borderBottom: i < suggestions.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                    }}>
                    <Search className="w-3 h-3 text-muted-foreground/30 shrink-0" />
                    <span className="font-sans text-sm" style={{ color: i === activeIdx ? "#F5A623" : "rgba(255,255,255,0.75)" }}>
                      {name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* === WEEKLY CHALLENGE CARD === */}
        {challenge && (
          <div className="w-full max-w-xl mb-6">
            <div className="rounded-2xl px-5 py-4 flex items-center gap-4 group cursor-pointer transition-all hover:scale-[1.01]"
              style={{
                background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(245,166,35,0.06) 100%)",
                border: "1px solid rgba(139,92,246,0.25)",
              }}
              onClick={handleChallengeClick}>

              {/* Left icon */}
              <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.35)" }}>
                <Zap className="w-5 h-5" style={{ color: "#8B5CF6" }} />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: "#8B5CF6" }}>
                    This Week's Challenge
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground/50">·</span>
                  <span className="font-mono text-[9px] text-muted-foreground/50">
                    {challenge.daysLeft === 0 ? "Ends tonight" : `${challenge.daysLeft}d left`}
                  </span>
                </div>
                <div className="font-display text-xl text-white truncate">{challenge.artist}</div>
                <div className="font-mono text-[10px] text-muted-foreground/60 mt-0.5">
                  Prep this artist · Compete on the leaderboard
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={e => { e.stopPropagation(); handleChallengeClick(); }}
                className="shrink-0 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all hover:opacity-90"
                style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", color: "#8B5CF6" }}>
                Try It →
              </button>
            </div>
          </div>
        )}

        {/* === TONIGHT'S LINEUP === */}
        <div className="w-full max-w-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="ruled-divider flex-1" />
            <span className="font-mono text-[9px] uppercase tracking-[0.35em] text-muted-foreground/50">Tonight's Lineup</span>
            <div className="ruled-divider flex-1" />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {LINEUP.map(({ name, color, emoji }) => (
              <button
                key={name}
                type="button"
                onClick={() => { setArtist(name); setShowDrop(false); }}
                className="group flex items-center gap-2 px-3.5 py-2 rounded-full font-sans text-sm transition-all duration-200 hover:scale-105"
                style={{
                  background: `${color}0f`,
                  border: `1px solid ${color}30`,
                  color: "rgba(255,255,255,0.65)",
                  boxShadow: `0 0 0 0 ${color}`,
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = `0 0 14px ${color}30`; (e.currentTarget as HTMLElement).style.color = color; (e.currentTarget as HTMLElement).style.borderColor = `${color}66`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)"; (e.currentTarget as HTMLElement).style.borderColor = `${color}30`; }}
              >
                <span className="text-xs">{emoji}</span>
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* === TICKER TAPE === */}
      <div className="relative z-10 border-t border-white/[0.05] overflow-hidden"
        style={{ background: "rgba(245,166,35,0.04)" }}>
        <div className="ticker-inner flex gap-0 py-2.5 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/40">
          {[TICKER, TICKER].map((t, i) => (
            <span key={i} className="whitespace-nowrap px-0">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
