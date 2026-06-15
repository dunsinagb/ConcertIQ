import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, Loader2, ArrowRight, Zap, Map, Disc, CheckCircle, Music } from "lucide-react";
import { useSearchArtist } from "@workspace/api-client-react";
import { useSearchContext } from "@/context/SearchContext";
import { useToast } from "@/hooks/use-toast";
import { LoadingSequence } from "@/components/LoadingSequence";

const LINEUP = [
  { name: "Taylor Swift",   color: "#FF2D78", emoji: "🌟" },
  { name: "Billie Eilish",  color: "#8B5CF6", emoji: "🖤" },
  { name: "The Weeknd",     color: "#06B6D4", emoji: "🌙" },
  { name: "Kendrick Lamar", color: "#EF4444", emoji: "🎤" },
  { name: "Coldplay",       color: "#F5A623", emoji: "💛" },
  { name: "Arctic Monkeys", color: "#00D4AA", emoji: "🎸" },
  { name: "Olivia Rodrigo", color: "#FF2D78", emoji: "💔" },
  { name: "Harry Styles",   color: "#A855F7", emoji: "🌈" },
  { name: "Bad Bunny",      color: "#F5A623", emoji: "🐰" },
  { name: "Radiohead",      color: "#3B82F6", emoji: "👁" },
];

const FEATURES = [
  { label: "Predict the setlist",   desc: "Algorithmically modeled probabilities based on their current tour.", Icon: Disc,        color: "#F5A623" },
  { label: "Sync every lyric",      desc: "Line-by-line preparation so you never miss a word in the crowd.",   Icon: Music,       color: "#FF2D78" },
  { label: "Map the energy arc",    desc: "Anticipate the emotional peaks and acoustic lulls of the show.",    Icon: Map,         color: "#8B5CF6" },
  { label: "Track your progress",   desc: "See exactly how many songs you still need before you're ready.",    Icon: CheckCircle, color: "#06B6D4" },
];

const TICKER = "PREDICT YOUR SETLIST · SYNC YOUR LYRICS · MAP THE ENERGY · OWN THE NIGHT · KNOW EVERY WORD · FEEL THE ARC · SUPERFAN MODE · ";

interface Challenge { artist: string; weekLabel: string; daysLeft: number; }

export default function Home() {
  const [artist, setArtist] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDrop, setShowDrop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [fetching, setFetching] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [emergency, setEmergency] = useState(false);
  const [, setLocation] = useLocation();
  const { setSearchResult } = useSearchContext();
  const searchArtist = useSearchArtist();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const doSearch = (name: string, isEmergency = false) => {
    if (!name.trim()) return;
    setShowDrop(false);
    if (isEmergency) sessionStorage.setItem("ciq_emergency", "1");
    else sessionStorage.removeItem("ciq_emergency");
    searchArtist.mutate(
      { data: { artist: name.trim() } },
      {
        onSuccess: (data) => { setSearchResult(data); setTimeout(() => setLocation("/results"), 400); },
        onError: () => toast({ title: "Search Failed", description: "Could not find artist or predict setlist.", variant: "destructive" }),
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (activeIdx >= 0 && suggestions[activeIdx]) ? suggestions[activeIdx] : artist;
    doSearch(name, emergency);
  };

  const handleEmergencyClick = () => {
    setEmergency(true);
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  const handleChallengeClick = () => {
    if (!challenge) return;
    setArtist(challenge.artist);
    setShowDrop(false);
    inputRef.current?.focus();
  };

  if (searchArtist.isPending) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <LoadingSequence />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden" style={{ background: "#050505", color: "#fff" }}>
      <style>{`
        @keyframes hybrid-beam {
          0%,100% { opacity:0.15; transform:rotate(-10deg) scaleX(1); }
          50%      { opacity:0.26; transform:rotate(-8deg) scaleX(1.05); }
        }
        .hybrid-beam-1 { animation: hybrid-beam 4s ease-in-out infinite; }
        .hybrid-beam-2 { animation: hybrid-beam 5.5s ease-in-out infinite; animation-delay:-1.5s; }
        .hybrid-beam-3 { animation: hybrid-beam 7s ease-in-out infinite; animation-delay:-3s; }
        @keyframes logo-drift {
          0%,100% { transform:rotate(-1.5deg) translateY(0px); }
          50%      { transform:rotate(-1.5deg) translateY(-6px); }
        }
        .logo-drift { animation: logo-drift 5s ease-in-out infinite; }
        @keyframes badge-blink { 0%,100%{opacity:0.5;} 50%{opacity:1;} }
        .badge-dot { animation: badge-blink 3s ease-in-out infinite; }
        @keyframes hybrid-ticker { 0%{transform:translateX(0);} 100%{transform:translateX(-50%);} }
        .hybrid-ticker { animation: hybrid-ticker 28s linear infinite; white-space:nowrap; }
        .hybrid-ticker:hover { animation-play-state:paused; }
        @keyframes gradient-shift { 0%,100%{background-position:0% 50%;} 50%{background-position:100% 50%;} }
        @keyframes emergency-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.4);} 50%{box-shadow:0 0 0 6px rgba(239,68,68,0);} }
        .emergency-pulse { animation: emergency-pulse 2s ease-in-out infinite; }
      `}</style>

      {/* SPOTLIGHT BEAMS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        {[
          { left: "12%", color: emergency ? "#EF4444" : "#F5A623", cls: "hybrid-beam-1" },
          { left: "50%", color: "#8B5CF6", cls: "hybrid-beam-2" },
          { left: "80%", color: "#FF2D78", cls: "hybrid-beam-3" },
        ].map((b, i) => (
          <div key={i} className={b.cls} style={{
            position: "absolute", top: "-5%", left: b.left,
            width: 180, height: "70vh",
            background: `linear-gradient(180deg,${b.color}28 0%,transparent 100%)`,
            clipPath: "polygon(30% 0%,70% 0%,100% 100%,0% 100%)",
          }} />
        ))}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 200, background: "linear-gradient(0deg,rgba(245,166,35,0.06) 0%,transparent 100%)" }} />
      </div>

      <div className="relative flex-1 flex flex-col items-center px-4 pt-20 pb-12" style={{ zIndex: 10, maxWidth: 960, margin: "0 auto", width: "100%" }}>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-10"
          style={{ border: "1px solid rgba(245,166,35,0.22)", background: "rgba(245,166,35,0.06)", backdropFilter: "blur(8px)" }}>
          <div className="badge-dot w-1.5 h-1.5 rounded-full" style={{ background: "#F5A623" }} />
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: "rgba(245,166,35,0.8)" }}>
            Intelligence for the obsessed
          </span>
        </div>

        {/* Logo */}
        <div className="logo-drift relative inline-block text-center mb-5">
          <div className="font-display" style={{
            fontSize: "clamp(68px,13vw,144px)", lineHeight: 0.9, letterSpacing: 2,
            background: "linear-gradient(135deg,#F5A623,#FF2D78,#8B5CF6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>CONCERTIQ</div>
          <div className="font-display" style={{
            fontSize: "clamp(68px,13vw,144px)", lineHeight: 0.9, letterSpacing: 2,
            color: "#FF2D78", opacity: 0.4, mixBlendMode: "screen", filter: "blur(2px)",
            position: "absolute", top: 3, left: 3, pointerEvents: "none",
          }}>CONCERTIQ</div>
          <div className="font-display" style={{
            fontSize: "clamp(68px,13vw,144px)", lineHeight: 0.9, letterSpacing: 2,
            color: "#8B5CF6", opacity: 0.32, mixBlendMode: "screen",
            position: "absolute", top: -3, left: -3, pointerEvents: "none",
          }}>CONCERTIQ</div>
        </div>

        <h1 className="font-sans text-center mb-3" style={{ fontSize: "clamp(20px,3.5vw,38px)", fontWeight: 300, lineHeight: 1.18, letterSpacing: "-0.01em", color: "rgba(255,255,255,0.85)" }}>
          Know every note{" "}
          <span style={{ color: "rgba(255,255,255,0.32)", fontStyle: "italic" }}>before they play it.</span>
        </h1>
        <p className="font-sans text-center mb-10" style={{ fontSize: 15, fontWeight: 300, color: "rgba(255,255,255,0.38)", maxWidth: 500, lineHeight: 1.7 }}>
          The concert prep app that maps the energy, syncs the lyrics, and predicts the setlist — so you never feel lost in the crowd.
        </p>

        {/* Emergency Mode Banner */}
        {!emergency ? (
          <button
            onClick={handleEmergencyClick}
            className="emergency-pulse w-full mb-5 rounded-2xl px-5 py-4 flex items-center gap-4 text-left transition-all hover:scale-[1.01]"
            style={{
              maxWidth: 640,
              background: "linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(245,166,35,0.06) 100%)",
              border: "1px solid rgba(239,68,68,0.3)",
            }}>
            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.35)", fontSize: 20 }}>
              🚨
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-xl" style={{ color: "#EF4444" }}>Show's tonight?</div>
              <div className="font-mono text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.38)" }}>
                Get your 30-min crash course — must-know tracks prioritized, everything ranked by urgency
              </div>
            </div>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg"
              style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.35)", color: "#EF4444" }}>
              Let's go →
            </span>
          </button>
        ) : (
          <div className="w-full mb-5 rounded-2xl px-5 py-3 flex items-center gap-3"
            style={{
              maxWidth: 640,
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.4)",
            }}>
            <span style={{ fontSize: 18 }}>🚨</span>
            <p className="font-mono text-[11px] uppercase tracking-wider flex-1" style={{ color: "#EF4444" }}>
              Emergency mode active — search for who you're seeing tonight
            </p>
            <button onClick={() => setEmergency(false)}
              className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors">
              cancel
            </button>
          </div>
        )}

        {/* Search bar */}
        <form onSubmit={handleSearch} className="w-full mb-6" style={{ maxWidth: 640 }}>
          <div ref={containerRef} className="relative group">
            <div className="absolute -inset-0.5 rounded-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"
              style={{
                background: emergency
                  ? "linear-gradient(90deg,#EF4444,#F5A623,#EF4444)"
                  : "linear-gradient(90deg,#F5A623,#FF2D78,#8B5CF6,#F5A623)",
                backgroundSize: "300% 100%",
                animation: "gradient-shift 3s linear infinite",
                filter: "blur(6px)",
              }} />
            <div className="relative flex items-center"
              style={{
                background: "#0a0a0a",
                border: emergency ? "1px solid rgba(239,68,68,0.35)" : "1px solid rgba(255,255,255,0.1)",
                borderRadius: showDrop ? "1rem 1rem 0 0" : "1rem",
                boxShadow: emergency ? "0 0 40px rgba(239,68,68,0.08)" : "0 0 40px rgba(139,92,246,0.1)",
              }}>
              <Search className="absolute left-5 w-5 h-5 pointer-events-none" style={{ color: emergency ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.28)" }} />
              {fetching && <Loader2 className="absolute right-36 w-4 h-4 animate-spin" style={{ color: "rgba(255,255,255,0.2)" }} />}
              <input
                ref={inputRef}
                value={artist}
                onChange={e => setArtist(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowDrop(true)}
                placeholder={emergency ? "Who are you seeing tonight?" : "Who's playing tonight?"}
                autoComplete="off"
                style={{ flex: 1, height: 62, paddingLeft: 52, paddingRight: 16, background: "transparent", border: "none", outline: "none", fontSize: 19, fontWeight: 300, fontFamily: "'DM Sans',sans-serif", color: "#fff" }}
              />
              <button type="submit"
                style={{
                  margin: 8, height: 46, padding: "0 24px", borderRadius: 10,
                  background: emergency ? "linear-gradient(135deg,#EF4444,#F5A623)" : "linear-gradient(135deg,#F5A623,#FF6B35)",
                  color: "#08080F", boxShadow: emergency ? "0 0 20px rgba(239,68,68,0.3)" : "0 0 20px rgba(245,166,35,0.3)",
                  border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                  fontFamily: "'Bebas Neue',sans-serif", fontSize: 20, letterSpacing: 2,
                }}>
                {emergency ? "PREP NOW" : "SCAN"} <ArrowRight style={{ width: 16, height: 16 }} />
              </button>
            </div>

            {showDrop && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 overflow-hidden"
                style={{ background: "#0c0c18", border: "1px solid rgba(245,166,35,0.15)", borderTop: "none", borderRadius: "0 0 1rem 1rem", boxShadow: "0 20px 40px rgba(0,0,0,0.7)" }}>
                {suggestions.map((name, i) => (
                  <button key={name} type="button"
                    onMouseDown={e => { e.preventDefault(); pickSuggestion(name); }}
                    onMouseEnter={() => setActiveIdx(i)}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 20px",
                      textAlign: "left", background: i === activeIdx ? "rgba(245,166,35,0.08)" : "transparent",
                      border: "none", borderBottom: i < suggestions.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                      cursor: "pointer",
                    }}>
                    <Search style={{ width: 12, height: 12, color: "rgba(255,255,255,0.22)", flexShrink: 0 }} />
                    <span className="font-sans text-sm" style={{ color: i === activeIdx ? "#F5A623" : "rgba(255,255,255,0.7)" }}>{name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Weekly challenge card */}
        {challenge && (
          <div className="w-full mb-10" style={{ maxWidth: 640 }}>
            <div onClick={handleChallengeClick}
              className="rounded-2xl px-5 py-4 flex items-center gap-4 cursor-pointer transition-all hover:scale-[1.01]"
              style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.08) 0%,rgba(245,166,35,0.05) 100%)", border: "1px solid rgba(139,92,246,0.2)" }}>
              <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(139,92,246,0.14)", border: "1px solid rgba(139,92,246,0.28)" }}>
                <Zap className="w-5 h-5" style={{ color: "#8B5CF6" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: "#8B5CF6" }}>This Week's Challenge</span>
                  <span className="font-mono text-[9px]" style={{ color: "rgba(255,255,255,0.28)" }}>·</span>
                  <span className="font-mono text-[9px]" style={{ color: "rgba(255,255,255,0.28)" }}>
                    {challenge.daysLeft === 0 ? "Ends tonight" : `${challenge.daysLeft}d left`}
                  </span>
                </div>
                <div className="font-display text-xl text-white truncate">{challenge.artist}</div>
                <div className="font-mono text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.38)" }}>Prep this artist · Compete on the leaderboard</div>
              </div>
              <button onClick={e => { e.stopPropagation(); handleChallengeClick(); }}
                className="shrink-0 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all hover:opacity-90"
                style={{ background: "rgba(139,92,246,0.14)", border: "1px solid rgba(139,92,246,0.32)", color: "#8B5CF6", cursor: "pointer" }}>
                Try It →
              </button>
            </div>
          </div>
        )}

        {/* Artist chips */}
        <div className="w-full mb-16" style={{ maxWidth: 720 }}>
          <div className="flex items-center gap-3 mb-5">
            <div className="ruled-divider flex-1" />
            <span className="font-mono text-[9px] uppercase tracking-[0.35em]" style={{ color: "rgba(255,255,255,0.28)" }}>Tonight's Lineup</span>
            <div className="ruled-divider flex-1" />
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 transition-opacity duration-500"
            style={{ opacity: 0.65 }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = "1"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = "0.65"; }}>
            {LINEUP.map(({ name, color, emoji }, i) => {
              const rot = ((i % 5) - 2) * 1.4;
              return (
                <button key={name} type="button"
                  onClick={() => { setArtist(name); setShowDrop(false); inputRef.current?.focus(); }}
                  className="font-sans text-sm transition-all duration-200 hover:scale-105"
                  style={{
                    padding: "7px 16px", borderRadius: 99, cursor: "pointer",
                    border: "1px solid rgba(255,255,255,0.13)", background: "rgba(255,255,255,0.03)",
                    color: "rgba(255,255,255,0.72)", transform: `rotate(${rot}deg)`,
                    fontWeight: 400, backdropFilter: "blur(4px)",
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = color + "18"; el.style.borderColor = color + "60"; el.style.color = color;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = "rgba(255,255,255,0.03)"; el.style.borderColor = "rgba(255,255,255,0.13)"; el.style.color = "rgba(255,255,255,0.72)";
                  }}>
                  <span style={{ marginRight: 6, fontSize: 12 }}>{emoji}</span>{name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feature callouts */}
        <div className="w-full" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 48 }}>
          <div className="flex flex-col md:flex-row gap-12">
            <div style={{ flex: "0 0 auto", width: "100%", maxWidth: 280 }}>
              <h2 className="font-display text-3xl text-white mb-3" style={{ letterSpacing: 1 }}>
                The Architecture<br />of a Show
              </h2>
              <p className="font-sans text-sm leading-relaxed" style={{ fontWeight: 300, color: "rgba(255,255,255,0.38)" }}>
                We don't just guess. We analyze historical data to build the definitive roadmap for your night — ranked by likelihood, prioritized by urgency.
              </p>
            </div>
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "32px 40px" }}>
              {FEATURES.map(({ label, desc, Icon, color }) => (
                <div key={label}>
                  <div className="inline-flex mb-4 p-3 rounded-2xl transition-colors duration-300"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = color + "44"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)"; }}>
                    <Icon style={{ width: 20, height: 20, color: color + "cc" }} />
                  </div>
                  <h3 className="font-display text-xl text-white mb-1.5" style={{ letterSpacing: 1 }}>{label}</h3>
                  <p className="font-sans text-sm leading-relaxed" style={{ fontWeight: 300, color: "rgba(255,255,255,0.38)" }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ticker tape */}
      <div className="relative overflow-hidden" style={{ zIndex: 10, background: "#F5A623", borderTop: "2px solid #FF6B35" }}>
        <div className="hybrid-ticker flex py-2" style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 26, letterSpacing: 3, color: "#08080F" }}>
          {[TICKER, TICKER].map((t, i) => <span key={i} className="whitespace-nowrap">{t}</span>)}
        </div>
      </div>
    </div>
  );
}
