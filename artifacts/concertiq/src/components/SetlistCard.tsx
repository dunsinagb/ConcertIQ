import { Link } from "wouter";
import { ChevronRight, Zap, Music2 } from "lucide-react";
import type { SetlistSong } from "@workspace/api-client-react";

interface SetlistCardProps {
  song: SetlistSong;
  index: number;
}

function energyColor(energy: number) {
  if (energy >= 75) return "#EF4444";
  if (energy >= 45) return "#F5A623";
  return "#3B82F6";
}

function energyLabel(energy: number) {
  if (energy >= 80) return "HIGH";
  if (energy >= 55) return "MED";
  return "LOW";
}

export function SetlistCard({ song, index }: SetlistCardProps) {
  const color = energyColor(song.energy);
  const prob = song.probability ? Math.round(song.probability * 100) : null;

  return (
    <Link href={`/song/${song.trackId}`}>
      <div
        className="group relative flex items-center gap-4 rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:scale-[1.01] hover:-translate-y-px"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {/* Left energy accent bar */}
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-200"
          style={{ background: color, boxShadow: `0 0 8px ${color}66` }}
        />

        {/* Faded giant track number background */}
        <div
          className="absolute right-3 top-1/2 -translate-y-1/2 font-display text-[72px] leading-none pointer-events-none select-none"
          style={{ color: "rgba(255,255,255,0.03)" }}
        >
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Track number badge */}
        <div
          className="relative ml-5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-bold"
          style={{ background: `${color}22`, border: `1px solid ${color}55`, color }}
        >
          {index + 1}
        </div>

        {/* Main content */}
        <div className="relative flex-1 min-w-0 py-4 pr-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-xl md:text-2xl tracking-wide text-foreground group-hover:text-primary transition-colors truncate">
                {song.title}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                {song.mood && (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {song.mood}
                  </span>
                )}
                {prob !== null && (
                  <>
                    <span className="text-muted-foreground/30 text-xs">·</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color }}>
                      {prob}% likely
                    </span>
                  </>
                )}
                {song.streams && (
                  <>
                    <span className="text-muted-foreground/30 text-xs">·</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{song.streams} streams</span>
                  </>
                )}
              </div>
            </div>

            {/* Energy meter + CTA */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3" style={{ color }} />
                  <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color }}>
                    {energyLabel(song.energy)} {song.energy}
                  </span>
                </div>
                <div className="w-20 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${song.energy}%`,
                      background: `linear-gradient(90deg, ${color}cc, ${color})`,
                      boxShadow: `0 0 6px ${color}88`,
                    }}
                  />
                </div>
              </div>
              <div
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0"
                style={{ background: `${color}18`, border: `1px solid ${color}44`, color }}
              >
                <Music2 className="w-3 h-3" />
                Prep
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
