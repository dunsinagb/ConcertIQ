import { useState, useEffect, useRef, useCallback } from "react";
import { X, Play, Pause, RotateCcw, Minus, Plus, Loader2, Music } from "lucide-react";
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

const CONTEXT_BEFORE = 2;
const CONTEXT_AFTER  = 3;

export function KaraokeMode({ lines, songTitle, artist, title, color, spotifyUrl, onClose }: KaraokeModeProps) {
  const [isPlaying, setIsPlaying]           = useState(false);
  const [currentTimeMs, setCurrentTimeMs]   = useState(0);
  const [syncOffsetMs, setSyncOffsetMs]     = useState(0);
  const [countdown, setCountdown]           = useState<number | null>(null);
  const [showHelp, setShowHelp]             = useState(true);
  const [instrPhase, setInstrPhase]         = useState<InstrumentalPhase>("idle");
  const [instrumentalUrl, setInstrumentalUrl] = useState<string | null>(null);

  const audioRef      = useRef<HTMLAudioElement | null>(null);
  const startTimeRef  = useRef<number | null>(null);
  const rafRef        = useRef<number | null>(null);
  const countdownRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  const getStem = useGetStem();

  const hasInstrumental = !!instrumentalUrl;

  // ── RAF timer — always drives lyrics time (audio plays as backing track only) ──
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

  // ── Audio element: sync play/pause state only (not time) ───────────────────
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

  // ── Instrumental fetch ──────────────────────────────────────────────────────
  const fetchInstrumental = useCallback(() => {
    setInstrPhase("finding");
    // Transition to "separating" label after iTunes lookup window (~3s)
    const sepTimer = setTimeout(() => {
      setInstrPhase(p => p === "finding" ? "separating" : p);
    }, 3000);

    getStem.mutate(
      { data: { artist, title } },
      {
        onSuccess: (res) => {
          clearTimeout(sepTimer);
          if (res.instrumentalUrl) {
            setInstrumentalUrl(res.instrumentalUrl);
            setInstrPhase("ready");
          } else {
            setInstrPhase("failed");
          }
        },
        onError: () => {
          clearTimeout(sepTimer);
          setInstrPhase("failed");
        },
      }
    );
  }, [artist, title, getStem]);

  // ── Countdown then play ─────────────────────────────────────────────────────
  const startWithCountdown = useCallback(() => {
    setShowHelp(false);
    setCountdown(3);
    let c = 3;
    countdownRef.current = setInterval(() => {
      c -= 1;
      if (c <= 0) {
        if (countdownRef.current) clearInterval(countdownRef.current);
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

  // ── Reset ───────────────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    setIsPlaying(false);
    setCurrentTimeMs(0);
    setSyncOffsetMs(0);
    setCountdown(null);
    setShowHelp(true);
    startTimeRef.current = null;
  }, []);

  // ── Toggle play/pause ───────────────────────────────────────────────────────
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

  // ── Keyboard shortcuts ──────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === " ")        { e.preventDefault(); togglePlay(); }
      if (e.key === "Escape")   onClose();
      if (e.key === "ArrowLeft")  setSyncOffsetMs(o => o + (e.shiftKey ? 10000 : 1000));
      if (e.key === "ArrowRight") setSyncOffsetMs(o => o - (e.shiftKey ? 10000 : 1000));
      if (e.key === "r" || e.key === "R") reset();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [togglePlay, onClose, reset]);

  // ── Derived display values ──────────────────────────────────────────────────
  const effectiveMs  = currentTimeMs + syncOffsetMs;
  let currentIndex   = 0;
  for (let i = 0; i < lines.length; i++) {
    if (effectiveMs >= lines[i].milliseconds) currentIndex = i;
    else break;
  }

  const displayLines = lines.map((line, i) => ({
    ...line, distance: i - currentIndex, index: i,
  })).filter(l => l.distance >= -CONTEXT_BEFORE && l.distance <= CONTEXT_AFTER);

  const mins = Math.floor(effectiveMs / 60000);
  const secs = Math.floor((effectiveMs % 60000) / 1000).toString().padStart(2, "0");

  const nextLine     = lines[currentIndex + 1];
  const currentLine  = lines[currentIndex];
  const lineProgress = nextLine && currentLine
    ? Math.min(1, (effectiveMs - currentLine.milliseconds) / (nextLine.milliseconds - currentLine.milliseconds))
    : 1;

  const isProcessing = instrPhase === "finding" || instrPhase === "separating";

  return (
    <div className="fixed inset-0 z-50 flex flex-col select-none"
      style={{ background: "#020208", touchAction: "manipulation" }}>
      <style>{`
        @keyframes karaoke-pulse {
          0%,100% { text-shadow: 0 0 40px ${color}60, 0 0 80px ${color}20; }
          50%      { text-shadow: 0 0 60px ${color}90, 0 0 120px ${color}40; }
        }
        @keyframes countdown-pop {
          0%   { opacity:0; transform:scale(0.4); }
          20%  { opacity:1; transform:scale(1.1); }
          80%  { opacity:1; transform:scale(1.0); }
          100% { opacity:0; transform:scale(0.8); }
        }
      `}</style>

      {/* Hidden audio element */}
      {instrumentalUrl && (
        <audio ref={audioRef} src={instrumentalUrl} preload="auto" className="hidden" />
      )}

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 50%, ${color}0a 0%, transparent 65%)` }} />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 shrink-0">
        <div>
          <p className="font-display text-xl text-white leading-tight">{songTitle}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/50 mt-0.5">{artist}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Instrumental badge */}
          {instrPhase === "ready" && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase tracking-wider"
              style={{ background: `rgba(${color === "#EF4444" ? "239,68,68" : color === "#F5A623" ? "245,166,35" : "59,130,246"},0.12)`, border: `1px solid ${color}35`, color }}>
              <Music className="w-3 h-3" />
              Instrumental via LALAL.AI
            </div>
          )}
          {/* Spotify link */}
          {spotifyUrl && instrPhase !== "ready" && (
            <a href={spotifyUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase tracking-wider transition-all hover:opacity-80"
              style={{ background: "rgba(30,215,96,0.1)", border: "1px solid rgba(30,215,96,0.25)", color: "#1ED760" }}>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              Open Spotify
            </a>
          )}
          <button onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </div>

      {/* Main lyric stage */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-8 overflow-hidden">

        {/* Countdown overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/70 backdrop-blur-sm">
            <div className="font-display text-center"
              style={{
                fontSize: "clamp(100px, 25vw, 200px)",
                color,
                animation: "countdown-pop 1s ease-out forwards",
                textShadow: `0 0 60px ${color}80`,
              }}>
              {countdown}
            </div>
          </div>
        )}

        {/* Help overlay */}
        {showHelp && countdown === null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/50 backdrop-blur-sm">
            <div className="text-center max-w-md px-6">
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
              <h2 className="font-display text-4xl text-white mb-2">Karaoke Mode</h2>

              {/* Instrumental section */}
              <div className="mb-6 rounded-2xl p-4 text-left"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60 mb-3">Option A — AI Instrumental</p>

                {instrPhase === "idle" && (
                  <button onClick={fetchInstrumental}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono text-xs uppercase tracking-wider transition-all hover:scale-[1.02]"
                    style={{ background: `${color}18`, border: `1px solid ${color}45`, color }}>
                    <Music className="w-4 h-4" />
                    Get Instrumental — AI strips the vocals
                  </button>
                )}

                {instrPhase === "finding" && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}>
                    <Loader2 className="w-4 h-4 text-purple-400 animate-spin shrink-0" />
                    <div>
                      <p className="font-mono text-xs text-purple-300 uppercase tracking-wider">Finding 30s preview…</p>
                      <p className="font-mono text-[9px] text-muted-foreground/50 mt-0.5">Locating audio clip from iTunes</p>
                    </div>
                  </div>
                )}

                {instrPhase === "separating" && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(245,166,35,0.08)", border: "1px solid rgba(245,166,35,0.2)" }}>
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                    <div>
                      <p className="font-mono text-xs text-amber-300 uppercase tracking-wider">Separating stems…</p>
                      <p className="font-mono text-[9px] text-muted-foreground/50 mt-0.5">LALAL.AI removing vocals — ~20s</p>
                    </div>
                  </div>
                )}

                {instrPhase === "ready" && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(57,255,20,0.08)", border: "1px solid rgba(57,255,20,0.25)" }}>
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
                    <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "#39FF14" }}>
                      Instrumental ready — lyrics will sync to audio
                    </p>
                  </div>
                )}

                {instrPhase === "failed" && (
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] text-red-400/70 text-center">No preview found for this track</p>
                    <button onClick={fetchInstrumental}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all hover:opacity-80"
                      style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444" }}>
                      Retry
                    </button>
                  </div>
                )}
              </div>

              {/* Manual / Spotify option */}
              <div className="mb-5 rounded-2xl p-4 text-left"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60 mb-3">Option B — Play on Spotify yourself</p>
                <p className="font-mono text-[10px] text-muted-foreground/50 leading-relaxed">
                  Start the song on Spotify, then tap Start below. Use ← → to nudge sync.
                </p>
                {spotifyUrl && (
                  <a href={spotifyUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider"
                    style={{ background: "rgba(30,215,96,0.1)", border: "1px solid rgba(30,215,96,0.2)", color: "#1ED760" }}
                    onClick={() => setTimeout(startWithCountdown, 2000)}>
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                    </svg>
                    Open Spotify → auto-starts in 2s
                  </a>
                )}
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <button onClick={startWithCountdown} disabled={isProcessing}
                  className="flex items-center gap-3 px-8 py-4 rounded-2xl font-display text-2xl transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: `linear-gradient(135deg, ${color}25, ${color}12)`, border: `1px solid ${color}50`, color }}>
                  <Play className="w-5 h-5 fill-current" />
                  {instrPhase === "ready" ? "Start Karaoke · 3-2-1" : "Start · 3-2-1"}
                </button>
                <p className="font-mono text-[9px] text-muted-foreground/30 uppercase tracking-widest">or press SPACE</p>
              </div>
            </div>
          </div>
        )}

        {/* Lyrics display */}
        <div className="w-full max-w-3xl text-center space-y-6">
          {displayLines.map(({ text, distance, index }) => {
            const isCurrent = distance === 0;

            let opacity = 0.15;
            if (isCurrent) opacity = 1;
            else if (distance === 1) opacity = 0.5;
            else if (distance === -1) opacity = 0.3;
            else if (Math.abs(distance) === 2) opacity = 0.15;

            let fontSize = "clamp(14px, 2vw, 22px)";
            if (isCurrent)           fontSize = "clamp(28px, 5.5vw, 72px)";
            else if (distance === 1) fontSize = "clamp(18px, 3vw, 36px)";
            else if (distance === -1) fontSize = "clamp(14px, 2.5vw, 28px)";

            return (
              <div key={index} className="transition-all duration-300"
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize,
                  letterSpacing: isCurrent ? "0.06em" : "0.04em",
                  lineHeight: 1.1,
                  color: isCurrent ? color : "#fff",
                  opacity,
                  animation: isCurrent ? "karaoke-pulse 2s ease-in-out infinite" : "none",
                  transform: isCurrent ? "scale(1.02)" : "scale(1)",
                }}>
                {text || "♪"}

                {isCurrent && nextLine && (
                  <div className="mt-3 mx-auto rounded-full overflow-hidden"
                    style={{ height: 3, maxWidth: 320, background: "rgba(255,255,255,0.1)" }}>
                    <div className="h-full rounded-full"
                      style={{
                        width: `${lineProgress * 100}%`,
                        background: color,
                        boxShadow: `0 0 8px ${color}80`,
                        transition: "width 0.05s linear",
                      }} />
                  </div>
                )}
              </div>
            );
          })}

          {lines.length === 0 && (
            <div style={{ opacity: 0.4, fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(24px,4vw,48px)", color }}>
              🎤 Lyrics loading...
            </div>
          )}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 shrink-0"
        style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(10px)" }}>

        {/* Time + Sync nudge */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-lg tabular-nums text-muted-foreground">{mins}:{secs}</span>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              {/* Coarse: ±10s */}
              <button onClick={() => setSyncOffsetMs(o => o + 10000)}
                className="px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider transition-all hover:opacity-80"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                −10s
              </button>
              {/* Fine: ±1s */}
              <button onClick={() => setSyncOffsetMs(o => o + 1000)}
                className="px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider transition-all hover:opacity-80"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                −1s
              </button>
              <span className="font-mono text-[8px] text-muted-foreground/30 px-0.5">lyrics</span>
              <button onClick={() => setSyncOffsetMs(o => o - 1000)}
                className="px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider transition-all hover:opacity-80"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                +1s
              </button>
              <button onClick={() => setSyncOffsetMs(o => o - 10000)}
                className="px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider transition-all hover:opacity-80"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                +10s
              </button>
            </div>
            {syncOffsetMs !== 0 && (
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8px] text-muted-foreground/30">
                  offset {syncOffsetMs > 0 ? `-${syncOffsetMs / 1000}s` : `+${Math.abs(syncOffsetMs) / 1000}s`}
                </span>
                <button onClick={() => setSyncOffsetMs(0)}
                  className="font-mono text-[8px] text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors">
                  reset
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-3">
          <button onClick={reset}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <RotateCcw className="w-4 h-4 text-white/40" />
          </button>
          <button onClick={togglePlay}
            className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${color}30, ${color}15)`,
              border: `2px solid ${color}60`,
              boxShadow: isPlaying ? `0 0 24px ${color}40` : "none",
            }}>
            {isPlaying
              ? <Pause className="w-6 h-6" style={{ color }} />
              : <Play className="w-6 h-6 ml-0.5" style={{ color }} />}
          </button>
        </div>

        {/* Keyboard hints */}
        <div className="hidden md:flex flex-col items-end gap-1">
          {[
            ["SPACE",       "play/pause"],
            ["← →",        "lyrics ±1s"],
            ["⇧← ⇧→",     "lyrics ±10s"],
            ["R",           "reset"],
            ["ESC",         "exit"],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center gap-2">
              <span className="font-mono text-[8px] px-1.5 py-0.5 rounded"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)" }}>
                {key}
              </span>
              <span className="font-mono text-[8px] text-muted-foreground/30 uppercase tracking-wider">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
