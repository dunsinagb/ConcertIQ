import { useState, useRef } from "react";
import { Mic, Play, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerBadge } from "./PartnerBadge";
import { useToast } from "@/hooks/use-toast";

interface AudioBriefingProps {
  songTitle: string;
  artist: string;
  mood?: string;
  energy: number;
  nextSong?: string;
}

export function AudioBriefing({ songTitle, artist, mood, energy, nextSong }: AudioBriefingProps) {
  const [status, setStatus] = useState<"idle" | "generating" | "playing" | "text">("idle");
  const [script, setScript] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setStatus("generating");
    
    try {
      const sessionId = localStorage.getItem("ciq_session") || "anon";
      const res = await fetch(`${import.meta.env.BASE_URL}api/briefing`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          "X-Session-ID": sessionId 
        },
        body: JSON.stringify({ songTitle, artist, mood: mood || "neutral", energy, nextSong }),
      });
      
      if (!res.ok) throw new Error("Failed to generate briefing");
      
      const contentType = res.headers.get("content-type") || "";
      
      if (contentType.includes("audio/mpeg")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.play();
          setStatus("playing");
        }
      } else {
        const json = await res.json();
        setScript(json.script);
        setStatus("text");
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Briefing Failed",
        description: "Could not generate the briefing right now.",
        variant: "destructive"
      });
      setStatus("idle");
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus("idle"); // or keeping the audio loaded, but let's reset for simplicity
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 relative overflow-hidden group">
      {/* Decorative bg */}
      <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
        <Mic className="w-32 h-32" />
      </div>
      
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="font-display text-xl flex items-center gap-2">
            <Mic className="w-5 h-5 text-primary" />
            AI Audio Briefing
          </h3>
          <p className="text-sm text-muted-foreground mt-1">Tour manager context for this track</p>
        </div>
        
        <PartnerBadge partner="ElevenLabs" />
      </div>

      <audio 
        ref={audioRef} 
        onEnded={() => setStatus("idle")} 
        className="hidden" 
      />

      {status === "idle" && (
        <Button onClick={handleGenerate} className="w-full sm:w-auto">
          <Play className="w-4 h-4 mr-2" />
          Generate Briefing
        </Button>
      )}

      {status === "generating" && (
        <Button disabled className="w-full sm:w-auto">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Building Briefing...
        </Button>
      )}

      {status === "playing" && (
        <div className="bg-primary/10 border border-primary/20 rounded p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-primary">
            <div className="flex gap-1 items-end h-4">
              <div className="w-1 bg-primary animate-[bounce_1s_infinite] h-full" />
              <div className="w-1 bg-primary animate-[bounce_0.8s_infinite] h-2/3" />
              <div className="w-1 bg-primary animate-[bounce_1.2s_infinite] h-full" />
              <div className="w-1 bg-primary animate-[bounce_0.9s_infinite] h-1/2" />
            </div>
            <span className="font-mono text-sm uppercase">Playing Briefing...</span>
          </div>
          <Button size="sm" variant="destructive" onClick={handleStop}>
            <Square className="w-3 h-3 mr-2" fill="currentColor" />
            Stop
          </Button>
        </div>
      )}

      {status === "text" && script && (
        <div className="bg-secondary/50 border border-border p-4 rounded text-sm italic border-l-4 border-l-primary leading-relaxed text-muted-foreground relative">
          "{script}"
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setStatus("idle")}
            className="absolute top-2 right-2 h-6 text-[10px] font-mono"
          >
            RESET
          </Button>
        </div>
      )}
    </div>
  );
}
