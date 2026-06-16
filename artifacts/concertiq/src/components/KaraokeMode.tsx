import { useState, useEffect, useRef, useCallback } from "react";
import { X, Play, Pause, RotateCcw, Loader2, Music, ChevronLeft, ChevronRight } from "lucide-react";
import type { LyricLine } from "@workspace/api-client-react";
import { useGetStem } from "@workspace/api-client-react";

interface KaraokeModeProps {
  lines: LyricLine[];
  songTitle: string;
  artist: string;
  title: string;
  color: string;
  spotifyUrl?: string | null;
  onClose: () => void;
}

type InstrumentalPhase = "idle" | "finding" | "separating" | "ready" | "failed";

// Find the 30s window in the lyrics that has the most repeated lines —
// iTunes previews are almost always from the chorus (most repeated section).
function estimateChorusStartMs(lines: LyricLine[]): number {
  if (lines.length < 6) return 0;
  const WINDOW = 30_000;
  const total = lines[lines.length - 1].milliseconds;
  const cleaned = lines.map(l => l.text.toLowerCase().replace(/[^\w\s]/g, "").trim());

  let bestScore = -1;
  let bestStart = 0;

  for (let i = 0; i < lines.length; i++) {
    const winStart = lines[i].milliseconds;
    const winEnd   = winStart + WINDOW;
    // Skip the first 15% (intro) and last 20% (outro)
    if (winStart < total * 0.15) continue;
    if (winStart > total * 0.80) continue;

    const inside  = lines.map((l, j) => ({ l, j })).filter(({ l }) => l.milliseconds >= winStart && l.milliseconds < winEnd);
    const outside = lines.map((l, j) => ({ l, j })).filter(({ l }) => l.milliseconds < winStart || l.milliseconds >= winEnd);

    let score = 0;
    for (const { j } of inside) {
      const t = cleaned[j];
      if (t.length < 5) continue;
      for (const { j: k } of outside) {
        if (cleaned[k] === t) score++;
      }
    }

    if (score > bestScore) { bestScore = score; bestStart = winStart; }
  }
  return bestStart;
}

export function KaraokeMode({ lines, songTitle, artist, title, color, spotifyUrl, onClose }: KaraokeModeProps) {
  const [isPlaying,      setIsPlaying]      = useState(false);
  const [currentTimeMs,  setCurrentTimeMs]  = useState(0);
  const [syncOffsetMs,   setSyncOffsetMs]   = useState(0);
  const [countdown,      setCountdown]      = useState<number | null>(null);
  const [showHelp,       setShowHelp]       = useState(true);
  const [instrPhase,     setInstrPhase]     = useState<InstrumentalPhase>("idle");
  const [instrumentalUrl, setInstrumentalUrl] = useState<string | null>(null);
  const [showSyncHint,   setShowSyncHint]   = useState(false);

  const audioRef     = useRef<HTMLAudioElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const rafRef       = useRef<number | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getStem = useGetStem();
  const hasInstrumental = !!instrumentalUrl;

  // ── Auto-apply chorus offset when instrumental becomes ready ───────────────
  useEffect(() => {
    if (instrPhase === "ready" && lines.length > 0) {
      setSyncOffsetMs(estimateChorusStartMs(lines));
    }
  }, [instrPhase, lines]);

  // ── RAF timer — always drives lyrics ──────────────────────────────────────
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
  }, [isPlaying]);

  // ── Audio element: mirror play/pause state only ───────────────────────────
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hasInstrumental) return;
    const onPlay  = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => { setIsPlaying(false); setCurrentTimeMs(0); };
    audio.addEventListener("play",  onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("play",  onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [hasInstrumental, instrumentalUrl]);

  // ── Show sync hint briefly after start ────────────────────────────────────
  useEffect(() => {
    if (isPlaying && hasInstrumental) {
      setShowSyncHint(true);
      const t = setTimeout(() => setShowSyncHint(false), 4000);
      return () => clearTimeout(t);
    }
  }, [isPlaying, hasInstrumental]);

  // ── Fetch instrumental ────────────────────────────────────────────────────
  const fetchInstrumental = useCallback(() => {
    setInstrPhase("finding");
    const sep = setTimeout(() => setInstrPhase(p => p === "finding" ? "separating" : p), 3000);
    getStem.mutate({ data: { artist, title } }, {
      onSuccess: (res) => {
        clearTimeout(sep);
        if (res.instrumentalUrl) { setInstrumentalUrl(res.instrumentalUrl); setInstrPhase("ready"); }
        else setInstrPhase("failed");
      },
      onError: () => { clearTimeout(sep); setInstrPhase("failed"); },
    });
  }, [artist, title, getStem]);

  // ── Countdown then play ───────────────────────────────────────────────────
  const startWithCountdown = useCallback(() => {
    setShowHelp(false);
    setCountdown(3);
    let c = 3;
    countdownRef.current = setInterval(() => {
      c -= 1;
      if (c <= 0) {
        clearInterval(countdownRef.current!);
        setCountdown(null);
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => setIsPlaying(true));
        } else {
          setIsPlaying(true);
        }
      } else {
        setCountdown(c);
      }
    }, 1000);
  }, []);

  // ── Reset ─────────────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    setIsPlaying(false);
    setCurrentTimeMs(0);
    setSyncOffsetMs(instrPhase === "ready" ? estimateChorusStartMs(lines) : 0);
    setCountdown(null);
    setShowHelp(true);
    startTimeRef.current = null;
  }, [instrPhase, lines]);

  // ── Toggle play/pause ─────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    if (showHelp) { startWithCountdown(); return; }
    if (countdown !== null) return;
    if (!isPlaying && currentTimeMs === 0) { startWithCountdown(); return; }
    if (audioRef.current) {
      isPlaying ? audioRef.current.pause() : audioRef.current.play().catch(() => {});
    } else {
      setIsPlaying(p => !p);
    }
  }, [showHelp, countdown, isPlaying, currentTimeMs, startWithCountdown]);

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === " ")         { e.preventDefault(); togglePlay(); }
      if (e.key === "Escape")    onClose();
      if (e.key === "ArrowLeft")  setSyncOffsetMs(o => o + 2000);
      if (e.key === "ArrowRight") setSyncOffsetMs(o => o - 2000);
      if (e.key === "r" || e.key === "R") reset();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [togglePlay, onClose, reset]);

  // ── Derived display ───────────────────────────────────────────────────────
  const effectiveMs = currentTimeMs + syncOffsetMs;

  let currentIndex = 0;
  for (let i = 0; i < lines.length; i++) {
    if (effectiveMs >= lines[i].milliseconds) currentIndex = i;
    else break;
  }

  const mins = Math.floor(effectiveMs / 60000);
  const secs = Math.floor((effectiveMs % 60000) / 1000).toString().padStart(2, "0");

  const nextLine    = lines[currentIndex + 1];
  const currentLine = lines[currentIndex];
  const lineProgress = nextLine && currentLine
    ? Math.min(1, (effectiveMs - currentLine.milliseconds) / (nextLine.milliseconds - currentLine.milliseconds))
    : 1;

  const isProcessing = instrPhase === "finding" || instrPhase === "separating";

  // Lines to show: 2 before, current, 3 after
  const SHOW_BEFORE = 2;
  const SHOW_AFTER  = 3;
  const displayLines = lines
    .map((line, i) => ({ ...line, dist: i - currentIndex, i }))
    .filter(l => l.dist >= -SHOW_BEFORE && l.dist <= SHOW_AFTER);

  return (
    <div className="fixed inset-0 z-50 flex flex-col select-none overflow-hidden"
      style={{ background: "#020208", touchAction: "manipulation" }}>
      <style>{`
        @keyframes karaoke-glow {
          0%,100% { opacity: 0.8; }
          50%      { opacity: 1; }
        }
        @keyframes pop-in {
          0%   { opacity:0; transform:scale(0.3); }
          60%  { transform:scale(1.08); }
          100% { opacity:1; transform:scale(1); }
        }
      `}</style>

      {hasInstrumental && (
        <audio ref={audioRef} src={instrumentalUrl!} preload="auto" loop className="hidden" />
      )}

      {/* Soft ambient glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse 80% 60% at 50% 40%, ${color}08 0%, transparent 70%)` }} />

      {/* ── Top bar ── */}
      <div className="relative z-10 flex items-center justify-between px-5 py-3 shrink-0">
        <div>
          <p className="font-display text-lg text-white leading-tight">{songTitle}</p>
          <p className="font-mono text-[9px] uppercase tracking-widest mt-0.5"
            style={{ color: `${color}80` }}>{artist}</p>
        </div>
        <div className="flex items-center gap-2">
          {instrPhase === "ready" && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[9px] uppercase tracking-wider"
              style={{ background: `${color}12`, border: `1px solid ${color}30`, color: `${color}cc` }}>
              <Music className="w-2.5 h-2.5" />AI Instrumental
            </div>
          )}
          <button onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <X className="w-3.5 h-3.5 text-white/50" />
          </button>
        </div>
      </div>

      {/* ── Main stage ── */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-8 overflow-hidden">

        {/* Countdown */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/60 backdrop-blur-sm">
            <div key={countdown} className="font-display text-center"
              style={{
                fontSize: "clamp(120px, 28vw, 220px)",
                color,
                animation: "pop-in 0.9s ease-out forwards",
                textShadow: `0 0 80px ${color}70`,
              }}>
              {countdown}
            </div>
          </div>
        )}

        {/* Help overlay */}
        {showHelp && countdown === null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/55 backdrop-blur-md">
            <div className="text-center w-full max-w-sm px-6">
              <div className="text-5xl mb-4">🎤</div>
              <h2 className="font-display text-4xl text-white mb-6">Karaoke</h2>

              {/* Instrumental card */}
              <div className="mb-4 rounded-2xl p-4"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>

                {instrPhase === "idle" && (
                  <button onClick={fetchInstrumental}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all hover:scale-[1.02] active:scale-95"
                    style={{ background: `${color}20`, border: `1px solid ${color}50`, color }}>
                    <Music className="w-4 h-4" />
                    Remove vocals with AI
                  </button>
                )}

                {instrPhase === "finding" && (
                  <div className="flex items-center justify-center gap-3 py-2">
                    <Loader2 className="w-4 h-4 animate-spin" style={{ color }} />
                    <span className="text-sm text-white/60">Finding preview…</span>
                  </div>
                )}

                {instrPhase === "separating" && (
                  <div className="flex items-center justify-center gap-3 py-2">
                    <Loader2 className="w-4 h-4 animate-spin" style={{ color: "#F5A623" }} />
                    <span className="text-sm text-amber-300/80">Removing vocals — ~20s</span>
                  </div>
                )}

                {instrPhase === "ready" && (
                  <div className="flex items-center justify-center gap-2 py-2">
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4ade80" }} />
                    <span className="text-sm font-medium" style={{ color: "#4ade80" }}>Instrumental ready ✓</span>
                  </div>
                )}

                {instrPhase === "failed" && (
                  <div className="flex flex-col items-center gap-2 py-1">
                    <p className="text-xs text-red-400/70">Couldn't find a preview for this track</p>
                    <button onClick={fetchInstrumental}
                      className="px-3 py-1.5 rounded-lg text-xs text-red-400 transition-all hover:opacity-80"
                      style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                      Try again
                    </button>
                  </div>
                )}
              </div>

              {/* Spotify fallback — only show if no instrumental */}
              {instrPhase !== "ready" && spotifyUrl && (
                <div className="mb-4 text-xs text-white/30 text-center">
                  or{" "}
                  <a href={spotifyUrl} target="_blank" rel="noopener noreferrer"
                    className="underline underline-offset-2 text-white/50 hover:text-white/80 transition-colors"
                    onClick={() => setTimeout(startWithCountdown, 2000)}>
                    open on Spotify
                  </a>
                  {" "}then tap Start
                </div>
              )}

              <button onClick={startWithCountdown} disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-display text-2xl transition-all hover:scale-[1.03] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg, ${color}22, ${color}0e)`, border: `1.5px solid ${color}55`, color }}>
                <Play className="w-5 h-5 fill-current" />
                {instrPhase === "ready" ? "Start Karaoke" : "Start"}
              </button>
              <p className="mt-2 font-mono text-[9px] text-white/20 uppercase tracking-widest">space to play</p>
            </div>
          </div>
        )}

        {/* ── Lyric stage (smooth scroll effect) ── */}
        <div className="w-full max-w-2xl text-center" style={{ height: "60vh", position: "relative", overflow: "hidden" }}>
          {/* Fade masks top/bottom */}
          <div className="absolute inset-x-0 top-0 h-16 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to bottom, #020208, transparent)" }} />
          <div className="absolute inset-x-0 bottom-0 h-16 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to top, #020208, transparent)" }} />

          {/* Lines */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
            {displayLines.map(({ text, dist, i }) => {
              const isCurrent = dist === 0;
              const isNext    = dist === 1;
              const isPrev    = dist === -1;

              const opacity =
                isCurrent ? 1 :
                isNext    ? 0.45 :
                isPrev    ? 0.25 :
                0.1;

              const scale =
                isCurrent ? 1 :
                isNext    ? 0.72 :
                isPrev    ? 0.65 :
                0.55;

              const fontSize = isCurrent
                ? "clamp(30px, 6vw, 72px)"
                : isNext
                ? "clamp(18px, 3.2vw, 40px)"
                : "clamp(13px, 2vw, 24px)";

              return (
                <div key={i}
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize,
                    letterSpacing: isCurrent ? "0.05em" : "0.04em",
                    lineHeight: 1.1,
                    color: isCurrent ? color : "#fff",
                    opacity,
                    transform: `scale(${scale})`,
                    transformOrigin: "center",
                    transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                    textShadow: isCurrent ? `0 0 40px ${color}50` : "none",
                    animation: isCurrent && isPlaying ? `karaoke-glow 1.8s ease-in-out infinite` : "none",
                  }}>
                  {text || "♪"}

                  {/* Progress bar under current line */}
                  {isCurrent && nextLine && (
                    <div className="mt-2 mx-auto rounded-full overflow-hidden"
                      style={{ height: 2, maxWidth: 240, background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full transition-none"
                        style={{
                          width: `${lineProgress * 100}%`,
                          background: color,
                          boxShadow: `0 0 6px ${color}80`,
                        }} />
                    </div>
                  )}
                </div>
              );
            })}

            {lines.length === 0 && (
              <div style={{ opacity: 0.3, fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(24px,4vw,48px)", color }}>
                ♪
              </div>
            )}
          </div>
        </div>

        {/* Floating sync hint — appears briefly after start, stays on hover */}
        {!showHelp && hasInstrumental && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-1 transition-all duration-500"
            style={{ opacity: showSyncHint ? 0.7 : 0 }}>
            <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">
              Use ← → to adjust if lyrics feel off
            </span>
          </div>
        )}
      </div>

      {/* ── Bottom controls ── */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 shrink-0"
        style={{ borderTop: "1px solid rgba(255,255,255,0.04)", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>

        {/* Left: time + subtle sync arrows */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-base tabular-nums text-white/30">{mins}:{secs}</span>
          {!showHelp && (
            <div className="flex items-center gap-0.5">
              <button onClick={() => setSyncOffsetMs(o => o + 2000)}
                className="w-7 h-7 rounded flex items-center justify-center transition-all hover:opacity-80 active:scale-90"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
                title="Lyrics early">
                <ChevronLeft className="w-3.5 h-3.5 text-white/30" />
              </button>
              <button onClick={() => setSyncOffsetMs(o => o - 2000)}
                className="w-7 h-7 rounded flex items-center justify-center transition-all hover:opacity-80 active:scale-90"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
                title="Lyrics late">
                <ChevronRight className="w-3.5 h-3.5 text-white/30" />
              </button>
            </div>
          )}
        </div>

        {/* Center: playback */}
        <div className="flex items-center gap-3">
          <button onClick={reset}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <RotateCcw className="w-3.5 h-3.5 text-white/30" />
          </button>
          <button onClick={togglePlay}
            className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${color}28, ${color}12)`,
              border: `2px solid ${color}55`,
              boxShadow: isPlaying ? `0 0 28px ${color}35` : "none",
            }}>
            {isPlaying
              ? <Pause className="w-6 h-6" style={{ color }} />
              : <Play  className="w-6 h-6 ml-0.5" style={{ color }} />}
          </button>
        </div>

        {/* Right: keyboard hints */}
        <div className="hidden md:flex flex-col items-end gap-0.5">
          {[["SPACE","play"], ["←→","sync"], ["R","restart"], ["ESC","exit"]].map(([k, d]) => (
            <div key={k} className="flex items-center gap-1.5">
              <span className="font-mono text-[7px] px-1 py-0.5 rounded"
                style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.25)" }}>{k}</span>
              <span className="font-mono text-[7px] text-white/15 uppercase tracking-wider">{d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
