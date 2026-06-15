import { useLocation } from "wouter";
import { ChevronRight, Zap, Music2, Flame, CheckCircle2 } from "lucide-react";
import type { SetlistSong } from "@workspace/api-client-react";
import { usePrep } from "@/context/PrepContext";

interface SetlistCardProps {
  song: SetlistSong;
  index: number;
  total?: number;
}

function energyColor(e: number) {
  if (e >= 75) return "#EF4444";
  if (e >= 45) return "#F5A623";
  return "#3B82F6";
}

function tourSignal(index: number, total: number, prob?: number | null): { label: string; color: string } | null {
  const p = prob ?? 0;
  if (index === 0 && p >= 75)                            return { label: "Tour Opener",      color: "#8B5CF6" };
  if (index === total - 1 && p >= 70)                    return { label: "Tour Closer",      color: "#06B6D4" };
  if (index >= total - 3 && index < total - 1 && p >= 80) return { label: "Encore Territory", color: "#06B6D4" };
  if (p >= 92)                                           return { label: "Every Night",      color: "#39FF14" };
  if (p >= 80 && p < 92)                                 return { label: "Most Nights",      color: "#F5A623" };
  return null;
}

const EQ_CLASSES = ["eq-bar-1","eq-bar-2","eq-bar-3","eq-bar-4","eq-bar-5","eq-bar-6","eq-bar-7"];
const EQ_HEIGHTS = [20, 14, 22, 12, 18, 10, 16];

export function SetlistCard({ song, index, total = 0 }: SetlistCardProps) {
  const { visitedIds, preppedIds } = usePrep();
  const [, navigate] = useLocation();
  const color = energyColor(song.energy);
  const prob  = song.probability ? Math.round(song.probability) : null;
  const isVisited = visitedIds.has(song.trackId);
  const isPrepped = preppedIds.has(song.trackId);
  const showEQ    = song.energy >= 70;
  const signal    = total > 0 ? tourSignal(index, total, song.probability) : null;

  const spotifyUrl = song.spotifyId
    ? `https://open.spotify.com/track/${song.spotifyId}`
    : null;

  return (
    <div
      onClick={() => navigate(`/song/${song.trackId}`)}
      className="group relative flex items-stretch rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:scale-[1.008] hover:-translate-y-px select-none"
      style={{
        background: isPrepped
          ? "rgba(57,255,20,0.04)"
          : isVisited
            ? "rgba(6,182,212,0.04)"
            : "rgba(255,255,255,0.03)",
        border: isPrepped
          ? "1px solid rgba(57,255,20,0.25)"
          : isVisited
            ? "1px solid rgba(6,182,212,0.2)"
            : "1px solid rgba(255,255,255,0.07)",
        boxShadow: song.mustKnow ? "0 0 20px rgba(245,166,35,0.06)" : "none",
      }}>

      {/* Left energy accent */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300"
        style={{ background: color, boxShadow: `0 0 8px ${color}66` }} />

      {/* Ghost track number */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 font-display leading-none pointer-events-none select-none"
        style={{ fontSize: 80, color: "rgba(255,255,255,0.025)" }}>
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Track number */}
      <div className="relative flex items-center justify-center shrink-0 ml-5 my-4 w-9 h-9 rounded-full font-mono text-xs font-bold"
        style={{ background: `${color}18`, border: `1px solid ${color}44`, color }}>
        {index + 1}
      </div>

      {/* Main content */}
      <div className="relative flex-1 min-w-0 py-3 px-3 pr-14">

        {/* Title row */}
        <div className="flex items-start gap-2 flex-wrap mb-1">
          {song.mustKnow && (
            <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full shrink-0 self-center"
              style={{ background: "rgba(245,166,35,0.15)", border: "1px solid rgba(245,166,35,0.4)", color: "#F5A623" }}>
              <Flame className="w-2.5 h-2.5" />
              Must Know
            </span>
          )}
          {signal && !song.mustKnow && (
            <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full shrink-0 self-center"
              style={{ background: `${signal.color}12`, border: `1px solid ${signal.color}35`, color: signal.color }}>
              {signal.label === "Tour Opener" ? "◀" : signal.label === "Tour Closer" ? "▶" : signal.label === "Every Night" ? "●" : "○"}
              {" "}{signal.label}
            </span>
          )}
          <p className="font-display text-xl md:text-[22px] tracking-wide text-foreground group-hover:text-primary transition-colors truncate">
            {song.title}
          </p>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {song.mood && (
            <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
              {song.mood}
            </span>
          )}
          {prob !== null && (
            <>
              <span className="text-muted-foreground/20 text-xs">·</span>
              <span className="font-mono text-[9px] uppercase tracking-wider" style={{ color }}>
                {prob}% likely
              </span>
            </>
          )}
          {song.streams && (
            <>
              <span className="text-muted-foreground/20 text-xs">·</span>
              <span className="font-mono text-[9px] text-muted-foreground">{song.streams}</span>
            </>
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="relative flex flex-col items-end justify-center gap-2 pr-4 shrink-0">

        {isPrepped ? (
          <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider check-in" style={{ color: "#39FF14" }}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            Prepped
          </div>
        ) : isVisited ? (
          <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider" style={{ color: "#06B6D4" }}>
            <CheckCircle2 className="w-3 h-3" />
            Visited
          </div>
        ) : null}

        {showEQ ? (
          <div className="hidden sm:flex items-end gap-[2px] h-5 opacity-60 group-hover:opacity-100 transition-opacity">
            {EQ_HEIGHTS.map((h, i) => (
              <div key={i} className={`eq-bar ${EQ_CLASSES[i]} w-[3px]`}
                style={{ height: h, background: color }} />
            ))}
          </div>
        ) : (
          <div className="hidden sm:flex flex-col items-end gap-1">
            <div className="flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" style={{ color }} />
              <span className="font-mono text-[9px] uppercase tracking-wider" style={{ color }}>{song.energy}</span>
            </div>
            <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full"
                style={{ width: `${song.energy}%`, background: `linear-gradient(90deg, ${color}bb, ${color})` }} />
            </div>
          </div>
        )}

        {spotifyUrl && (
          <button type="button"
            onClick={e => { e.stopPropagation(); window.open(spotifyUrl, "_blank", "noopener,noreferrer"); }}
            className="hidden group-hover:flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider px-2 py-1 rounded transition-all"
            style={{ background: "rgba(30,215,96,0.12)", border: "1px solid rgba(30,215,96,0.3)", color: "#1ED760" }}>
            <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
            </svg>
            Listen
          </button>
        )}

        <div className="hidden group-hover:flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider px-2 py-1 rounded transition-all"
          style={{ background: `${color}15`, border: `1px solid ${color}40`, color }}>
          <Music2 className="w-2.5 h-2.5" />
          Prep
          <ChevronRight className="w-2.5 h-2.5" />
        </div>
      </div>
    </div>
  );
}
