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
      const res = await fetch(`${import.meta.env.BASE_URL}api/briefing`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Session-ID": localStorage.getItem("ciq_session") || "anon" },
        body: JSON.stringify({ songTitle, artist, mood: mood || "neutral", energy, nextSong }),
      });
      if (!res.ok) throw new Error();
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("audio/mpeg")) {
        const url = URL.createObjectURL(await res.blob());
        if (audioRef.current) { audioRef.current.src = url; audioRef.current.play(); setStatus("playing"); }
      } else {
        setScript((await res.json()).script);
        setStatus("text");
      }
    } catch {
      toast({ title: "Briefing Failed", description: "Could not generate briefing right now.", variant: "destructive" });
      setStatus("idle");
    }
  };

  const handleStop = () => {
    audioRef.current?.pause();
    setStatus("idle");
  };

  return (
    <div className="rounded-2xl p-5 relative overflow-hidden"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

      {/* Decorative mic watermark */}
      <div className="absolute -bottom-4 -right-4 opacity-[0.04] pointer-events-none">
        <Mic className="w-28 h-28" />
      </div>

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl flex items-center gap-2">
              <Mic className="w-4 h-4 text-primary" />
              AI Audio Briefing
            </h3>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">Tour manager context</p>
          </div>
          <PartnerBadge partner="ElevenLabs" />
        </div>

        <audio ref={audioRef} onEnded={() => setStatus("idle")} className="hidden" />

        {status === "idle" && (
          <Button onClick={handleGenerate} size="sm" className="w-full font-mono uppercase tracking-wider text-xs">
            <Play className="w-3.5 h-3.5 mr-2" />
            Generate Briefing
          </Button>
        )}

        {status === "generating" && (
          <Button disabled size="sm" className="w-full font-mono uppercase tracking-wider text-xs">
            <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
            Building…
          </Button>
        )}

        {status === "playing" && (
          <div className="rounded-xl px-4 py-3 flex items-center justify-between"
            style={{ background: "rgba(245,166,35,0.08)", border: "1px solid rgba(245,166,35,0.2)" }}>
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5 items-end h-4">
                {[1, 0.55, 0.85, 0.4, 0.7, 0.9, 0.5].map((h, i) => (
                  <div key={i} className="w-0.5 rounded-full bg-primary"
                    style={{ height: `${h * 16}px`, animation: `waveform ${0.4 + i * 0.1}s ease-in-out infinite alternate` }} />
                ))}
              </div>
              <span className="font-mono text-xs text-primary uppercase tracking-wider">Playing…</span>
            </div>
            <button onClick={handleStop}
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <Square className="w-2.5 h-2.5" fill="currentColor" />
              Stop
            </button>
          </div>
        )}

        {status === "text" && script && (
          <div className="rounded-xl p-4 text-sm italic leading-relaxed text-muted-foreground relative"
            style={{ background: "rgba(255,255,255,0.03)", borderLeft: "3px solid #F5A623", paddingLeft: "1rem" }}>
            <p>"{script}"</p>
            <button onClick={() => setStatus("idle")}
              className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
              ← Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
