import { useState, useEffect, useRef } from "react";
import { Play, Pause } from "lucide-react";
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
      
      const updateTime = (time: number) => {
        if (startTimeRef.current !== null) {
          setCurrentTimeMs(time - startTimeRef.current);
        }
        rafRef.current = requestAnimationFrame(updateTime);
      };
      
      rafRef.current = requestAnimationFrame(updateTime);
    } else {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    }
    
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, currentTimeMs]);

  // Find current line index
  let currentIndex = 0;
  for (let i = 0; i < lines.length; i++) {
    if (currentTimeMs >= lines[i].milliseconds) {
      currentIndex = i;
    } else {
      break;
    }
  }

  useEffect(() => {
    // Scroll active line into view
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector('.lyric-active');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const reset = () => {
    setIsPlaying(false);
    setCurrentTimeMs(0);
  };

  if (!lines || lines.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-12 text-center">
        <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest">Lyrics coming soon</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg flex flex-col h-[400px]">
      <div className="p-4 border-b border-border flex justify-between items-center bg-secondary/30">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={togglePlay} className="h-8 w-8 rounded-full border-primary/50 text-primary hover:bg-primary/10">
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </Button>
          <div className="font-mono text-xs text-muted-foreground">
            {Math.floor(currentTimeMs / 1000 / 60)}:{(Math.floor(currentTimeMs / 1000) % 60).toString().padStart(2, '0')}
          </div>
        </div>
        
        <Button variant="ghost" size="sm" onClick={reset} className="h-8 text-xs font-mono text-muted-foreground">
          RESET
        </Button>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 space-y-6 relative"
      >
        <div className="py-20" /> {/* Top padding for scrolling */}
        
        {lines.map((line, i) => {
          const isActive = i === currentIndex;
          const isPast = i < currentIndex;
          
          return (
            <div 
              key={i} 
              className={`transition-all duration-300 ${
                isActive 
                  ? "lyric-active text-2xl md:text-3xl font-bold text-primary scale-105 origin-left" 
                  : isPast
                    ? "text-xl text-muted-foreground/50"
                    : "text-xl text-muted-foreground"
              }`}
            >
              {line.text || "♪"}
            </div>
          );
        })}
        
        <div className="py-20" /> {/* Bottom padding */}
      </div>
    </div>
  );
}
