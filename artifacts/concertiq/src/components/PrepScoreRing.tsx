import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

interface PrepScoreRingProps {
  score: number;
  total: number;
  prepped: number;
  visited: number;
  onReset?: () => void;
  artistName?: string;
  onShareClick?: () => void;
}

function scoreColor(s: number) {
  if (s >= 100) return "#39FF14";
  if (s >= 67)  return "#06B6D4";
  if (s >= 34)  return "#F5A623";
  if (s > 0)    return "#FF6B35";
  return "#FF2D78";
}

function scoreLabel(s: number) {
  if (s >= 100) return "SUPERFAN 🎸";
  if (s >= 80)  return "ALMOST READY";
  if (s >= 50)  return "IN PREP MODE";
  if (s >= 20)  return "GETTING STARTED";
  return "START PREPPING";
}

function scoreQuip(s: number, mustKnowTotal: number) {
  if (s >= 100) return "You know this setlist better than the band.";
  if (s >= 67)  return "Solid prep — hit the remaining songs and you're golden.";
  if (s >= 34)  return `Focus on the ${mustKnowTotal} Must Know tracks first.`;
  if (s > 0)    return "Good start. Keep going — the show won't wait.";
  return "Click any song below to start your prep. It takes less than 5 min.";
}

const R = 52;
const CIRC = 2 * Math.PI * R;

export function PrepScoreRing({ score, total, prepped, visited, onReset, artistName, onShareClick }: PrepScoreRingProps) {
  const [animScore, setAnimScore] = useState(0);
  const [showConcertReady, setShowConcertReady] = useState(false);
  const confettiFiredRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimScore(score), 120);
    return () => clearTimeout(t);
  }, [score]);

  useEffect(() => {
    if (score >= 100 && !confettiFiredRef.current) {
      confettiFiredRef.current = true;
      setShowConcertReady(true);

      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#F5A623", "#FF2D78", "#8B5CF6", "#39FF14", "#06B6D4"],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#F5A623", "#FF2D78", "#8B5CF6", "#39FF14", "#06B6D4"],
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();

      const hideTimer = setTimeout(() => setShowConcertReady(false), 4000);
      return () => clearTimeout(hideTimer);
    }
  }, [score]);

  const offset = CIRC * (1 - animScore / 100);
  const color  = scoreColor(animScore);
  const label  = scoreLabel(animScore);
  const isMax  = animScore >= 100;

  return (
    <div className="relative">
      {/* Concert Ready! overlay */}
      {showConcertReady && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div
            className="concert-ready-badge text-center"
            style={{
              animation: "concertReadyPop 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards",
              background: "linear-gradient(135deg, rgba(57,255,20,0.15), rgba(245,166,35,0.15))",
              border: "2px solid #39FF14",
              borderRadius: 16,
              padding: "16px 32px",
              boxShadow: "0 0 40px rgba(57,255,20,0.4)",
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 4 }}>🎸</div>
            <div className="font-display text-3xl" style={{ color: "#39FF14", textShadow: "0 0 20px #39FF1480" }}>
              CONCERT READY!
            </div>
            <div className="font-mono text-xs uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>
              You know every song
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes concertReadyPop {
          0% { opacity: 0; transform: scale(0.5); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div className="relative rounded-2xl px-5 py-5 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, rgba(255,255,255,0.03) 0%, ${color}08 100%)`,
          border: `1px solid ${color}30`,
          boxShadow: `0 0 40px ${color}0a, inset 0 1px 0 rgba(255,255,255,0.06)`,
        }}>

        {/* Background score watermark */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 font-display leading-none select-none pointer-events-none"
          style={{ fontSize: 140, color: `${color}08` }}>
          {animScore}
        </div>

        <div className="relative flex flex-col sm:flex-row items-center gap-5">

          {/* Score ring */}
          <div className="relative shrink-0" style={{ width: 124, height: 124 }}>
            <svg width="124" height="124" viewBox="0 0 124 124"
              className={isMax ? "pulse-beat" : ""}>
              <circle cx="62" cy="62" r={R} fill="none"
                stroke="rgba(255,255,255,0.06)" strokeWidth="9" />
              <circle cx="62" cy="62" r={R} fill="none"
                stroke={color} strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={offset}
                transform="rotate(-90 62 62)"
                className="score-ring-track"
                style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-display leading-none ${isMax ? "neon-green" : ""}`}
                style={{ fontSize: 38, color }}>
                {animScore}
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.15em] text-muted-foreground mt-0.5">
                IQ Score
              </span>
            </div>
            {isMax && (
              <div className="absolute -top-1 -right-1 text-xl achievement-pop">🎸</div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className={`font-display text-2xl mb-0.5 ${isMax ? "neon-green" : ""}`}
              style={{ color }}>
              {label}
            </div>
            <p className="font-mono text-[10px] text-muted-foreground mb-3">
              {visited} visited · {prepped} prepped · {total - visited} remaining
            </p>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
                <div className="h-full rounded-full"
                  style={{
                    width: `${animScore}%`,
                    background: `linear-gradient(90deg, ${color}88, ${color})`,
                    boxShadow: `0 0 8px ${color}55`,
                    transition: "width 1.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }} />
              </div>
            </div>

            <p className="font-mono text-[10px] text-muted-foreground/70 mt-2 italic">
              {scoreQuip(animScore, total)}
            </p>

            {/* Share button */}
            {score > 0 && onShareClick && (
              <button
                onClick={onShareClick}
                className="mt-3 font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all hover:opacity-80 flex items-center gap-1.5"
                style={{ background: `${color}15`, border: `1px solid ${color}35`, color }}
              >
                <span>↗</span> Share Score {artistName ? `· ${artistName}` : ""}
              </button>
            )}
          </div>

          {/* Reset */}
          {score > 0 && onReset && (
            <button onClick={onReset}
              className="absolute top-3 right-3 font-mono text-[9px] uppercase tracking-widest text-muted-foreground/40 hover:text-muted-foreground transition-colors">
              reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
