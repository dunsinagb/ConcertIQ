import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LyricLine } from "@workspace/api-client-react";

interface LyricStageProps {
  lines: LyricLine[];
}

export function LyricStage({ lines }: LyricStageProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isPlaying) {
      startTimeRef.current = performance.now() - currentTimeMs;
      const tick = (t: number) => {
        if (startTimeRef.current !== null) setCurrentTimeMs(t - startTimeRef.current);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, currentTimeMs]);

  let currentIndex = 0;
  for (let i = 0; i < lines.length; i++) {
    if (currentTimeMs >= lines[i].milliseconds) currentIndex = i;
    else break;
  }

  useEffect(() => {
    if (!scrollRef.current) return;
    const active = scrollRef.current.querySelector(".lyric-active");
    if (active) active.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [currentIndex]);

  if (!lines?.length) {
    return (
      <div className="rounded-2xl p-12 text-center"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="text-3xl mb-3">🎤</div>
        <p className="text-muted-foreground font-mono text-xs uppercase tracking-widest">Lyrics coming soon</p>
        <p className="text-muted-foreground/50 font-sans text-sm mt-2">Add a Musixmatch API key to enable real lyrics</p>
      </div>
    );
  }

  const mins = Math.floor(currentTimeMs / 60000);
  const secs = (Math.floor(currentTimeMs / 1000) % 60).toString().padStart(2, "0");

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden h-[440px]"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

      {/* Controls bar */}
      <div className="px-5 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)" }}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-110 active:scale-95"
            style={{
              background: isPlaying ? "rgba(245,166,35,0.15)" : "rgba(245,166,35,0.1)",
              border: "1px solid rgba(245,166,35,0.4)",
              color: "#F5A623",
            }}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">{mins}:{secs}</span>
          {isPlaying && (
            <div className="flex gap-0.5 items-end h-3">
              {[1, 0.6, 0.9, 0.4, 0.7].map((h, i) => (
                <div key={i} className="w-0.5 rounded-full bg-primary"
                  style={{ height: `${h * 12}px`, animation: `waveform ${0.5 + i * 0.15}s ease-in-out infinite alternate` }} />
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => { setIsPlaying(false); setCurrentTimeMs(0); }}
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Lyrics scroll area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-4 relative"
        style={{ scrollbarWidth: "none" }}>

        {/* Top fade */}
        <div className="sticky top-0 h-12 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(8,8,16,0.95), transparent)", marginBottom: "-12px", zIndex: 1 }} />

        <div className="py-16 space-y-5">
          {lines.map((line, i) => {
            const isActive = i === currentIndex;
            const isPast = i < currentIndex;
            const isNext = i === currentIndex + 1;

            return (
              <div
                key={i}
                className={`transition-all duration-400 leading-snug ${isActive ? "lyric-active" : ""}`}
                style={{
                  fontSize: isActive ? "1.6rem" : isNext ? "1.1rem" : "1rem",
                  fontFamily: "Bebas Neue, sans-serif",
                  letterSpacing: "0.05em",
                  color: isActive
                    ? "#F5A623"
                    : isPast
                    ? "rgba(255,255,255,0.18)"
                    : isNext
                    ? "rgba(255,255,255,0.45)"
                    : "rgba(255,255,255,0.25)",
                  transform: isActive ? "scale(1.02)" : "scale(1)",
                  transformOrigin: "left center",
                  textShadow: isActive ? "0 0 20px rgba(245,166,35,0.4)" : "none",
                  transition: "all 0.35s ease",
                }}
              >
                {line.text || "♪"}
              </div>
            );
          })}
        </div>

        {/* Bottom fade */}
        <div className="sticky bottom-0 h-12 pointer-events-none"
          style={{ background: "linear-gradient(to top, rgba(8,8,16,0.95), transparent)", marginTop: "-12px" }} />
      </div>
    </div>
  );
}
