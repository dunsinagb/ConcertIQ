import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import type { SetlistSong } from "@workspace/api-client-react";
import { PartnerBadge } from "./PartnerBadge";

interface SetlistCardProps {
  song: SetlistSong;
  index: number;
}

export function SetlistCard({ song, index }: SetlistCardProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-card border border-border p-4 rounded-lg hover:bg-secondary/50 transition-colors group">
      <div className="flex items-center gap-4 flex-1">
        <span className="font-mono text-muted-foreground w-6">#{index + 1}</span>
        
        <div className="flex-1 min-w-0">
          <Link href={`/song/${song.trackId}`} className="group-hover:text-primary transition-colors flex items-center gap-2 font-display tracking-wide text-2xl">
            {song.title}
            <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity -ml-2 group-hover:ml-0" />
          </Link>
          
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {song.probability && (
              <span className="font-mono text-[10px] text-muted-foreground">
                PROB: {Math.round(song.probability * 100)}%
              </span>
            )}
            
            {song.streams && (
              <>
                <span className="text-muted-foreground text-xs">•</span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {song.streams}
                </span>
              </>
            )}
            
            <div className="flex gap-1 ml-2">
              <PartnerBadge partner="Musixmatch" />
              {song.mood && <PartnerBadge partner="Cyanite" />}
              {song.streams && <PartnerBadge partner="Songstats" />}
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-3 w-full sm:w-auto">
        {song.mood && (
          <div className="px-2 py-1 rounded bg-secondary text-xs font-mono uppercase tracking-wider text-muted-foreground border border-border">
            {song.mood}
          </div>
        )}
        
        <div className="flex flex-col gap-1 w-full sm:w-24">
          <div className="flex justify-between items-center text-[9px] font-mono text-muted-foreground uppercase">
            <span>Energy</span>
            <span>{song.energy}</span>
          </div>
          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full" 
              style={{ width: `${song.energy}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
