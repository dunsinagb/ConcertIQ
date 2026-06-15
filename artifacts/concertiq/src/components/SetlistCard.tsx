import { Link } from "wouter";
import { ChevronRight, Zap, Music2, ExternalLink, Flame } from "lucide-react";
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
  const prob = song.probability ? Math.round(song.probability) : null;
  const spotifyUrl = song.spotifyId
    ? `https://open.spotify.com/track/${song.spotifyId}`
    : null;

  return (
    <div
      className="group relative flex items-center gap-4 rounded-xl overflow-hidden transition-all duration-200 hover:scale-[1.005] hover:-translate-y-px"
      style={{
        background: song.mustKnow
          ? "rgba(245,166,35,0.05)"
          : "rgba(255,255,255,0.03)",
        border: song.mustKnow
          ? "1px solid rgba(245,166,35,0.2)"
          : "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Left energy accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-200"
        style={{ background: color, boxShadow: `0 0 8px ${color}66` }}
      />

      {/* Faded giant track number */}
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
            <div className="flex items-center gap-2 flex-wrap">
              {song.mustKnow && (
                <span
                  className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    background: "rgba(245,166,35,0.15)",
                    border: "1px solid rgba(245,166,35,0.4)",
                    color: "#F5A623",
                  }}
                >
                  <Flame className="w-2.5 h-2.5" />
                  Must Know
                </span>
              )}
              <Link href={`/song/${song.trackId}`}>
                <p className="font-display text-xl md:text-2xl tracking-wide text-foreground group-hover:text-primary transition-colors truncate cursor-pointer">
                  {song.title}
                </p>
              </Link>
            </div>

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

          {/* Right side: energy + actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Energy meter */}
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

            {/* Spotify button */}
            {spotifyUrl && (
              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Listen on Spotify"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all duration-200 opacity-0 group-hover:opacity-100"
                style={{
                  background: "rgba(30,215,96,0.1)",
                  border: "1px solid rgba(30,215,96,0.3)",
                  color: "#1ED760",
                }}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                </svg>
                Listen
              </a>
            )}

            {/* Prep CTA */}
            <Link href={`/song/${song.trackId}`}>
              <div
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0 cursor-pointer"
                style={{ background: `${color}18`, border: `1px solid ${color}44`, color }}
              >
                <Music2 className="w-3 h-3" />
                Prep
                <ChevronRight className="w-3 h-3" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
