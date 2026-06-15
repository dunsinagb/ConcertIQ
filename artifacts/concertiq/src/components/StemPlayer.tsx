import { useState, useRef } from "react";
import { Music, Play, Square, Loader2, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerBadge } from "./PartnerBadge";
import { useGetStem } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface StemPlayerProps {
  artist: string;
  title: string;
}

export function StemPlayer({ artist, title }: StemPlayerProps) {
  const [phase, setPhase] = useState<"idle" | "finding" | "separating" | "ready" | "playing">("idle");
  const [vocalUrl, setVocalUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  const getStem = useGetStem();

  const handlePractice = () => {
    // Already have the URL — just play
    if (vocalUrl && audioRef.current) {
      audioRef.current.play();
      setPhase("playing");
      return;
    }

    setPhase("finding");
    getStem.mutate(
      { data: { artist, title } },
      {
        onSuccess: (res) => {
          if (res.vocalUrl) {
            setVocalUrl(res.vocalUrl);
            setPhase("ready");
            setTimeout(() => {
              if (audioRef.current) {
                audioRef.current.play();
                setPhase("playing");
              }
            }, 150);
          } else {
            toast({
              title: "No Preview Found",
              description: "Couldn't find a preview clip for this track to isolate.",
              variant: "destructive",
            });
            setPhase("idle");
          }
        },
        onError: () => {
          toast({
            title: "Stem Separation Failed",
            description: "LALAL.AI couldn't process this track right now.",
            variant: "destructive",
          });
          setPhase("idle");
        },
      }
    );

    // Show "separating" message after 3s (iTunes lookup is fast, LALAL takes ~20-30s)
    setTimeout(() => {
      setPhase(p => p === "finding" ? "separating" : p);
    }, 3000);
  };

  const handleStop = () => {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setPhase("ready");
  };

  const isProcessing = phase === "finding" || phase === "separating";

  return (
    <div className="relative rounded-2xl p-5 overflow-hidden"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

      {/* Decorative mic watermark */}
      <div className="absolute -bottom-4 -right-4 opacity-[0.04] pointer-events-none">
        <Mic className="w-28 h-28" />
      </div>

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl flex items-center gap-2">
              <Music className="w-4 h-4 text-primary" />
              Vocal Isolation
            </h3>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">Practice along — no music, just voice</p>
          </div>
          <PartnerBadge partner="LALAL" />
        </div>

        {vocalUrl && (
          <audio ref={audioRef} src={vocalUrl} onEnded={() => setPhase("ready")} className="hidden" />
        )}

        {/* Idle */}
        {phase === "idle" && (
          <Button onClick={handlePractice} size="sm" className="w-full font-mono uppercase tracking-wider text-xs">
            <Play className="w-3.5 h-3.5 mr-2" />
            Isolate Vocals
          </Button>
        )}

        {/* Finding preview */}
        {phase === "finding" && (
          <div className="rounded-xl px-4 py-3 flex items-center gap-3"
            style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)" }}>
            <Loader2 className="w-4 h-4 text-purple-400 animate-spin shrink-0" />
            <div>
              <p className="font-mono text-xs text-purple-300 uppercase tracking-wider">Finding preview…</p>
              <p className="font-mono text-[10px] text-muted-foreground mt-0.5">Locating 30s audio clip</p>
            </div>
          </div>
        )}

        {/* Separating stems */}
        {phase === "separating" && (
          <div className="rounded-xl px-4 py-3 flex items-center gap-3"
            style={{ background: "rgba(245,166,35,0.08)", border: "1px solid rgba(245,166,35,0.2)" }}>
            <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
            <div>
              <p className="font-mono text-xs text-primary uppercase tracking-wider">Separating stems…</p>
              <p className="font-mono text-[10px] text-muted-foreground mt-0.5">LALAL.AI is isolating the vocal — ~20s</p>
            </div>
          </div>
        )}

        {/* Ready (play again) */}
        {phase === "ready" && (
          <Button onClick={handlePractice} size="sm" className="w-full font-mono uppercase tracking-wider text-xs"
            style={{ background: "rgba(30,215,96,0.15)", border: "1px solid rgba(30,215,96,0.3)", color: "#1ED760" }}>
            <Play className="w-3.5 h-3.5 mr-2" />
            Play Isolated Vocals
          </Button>
        )}

        {/* Playing */}
        {phase === "playing" && (
          <div className="rounded-xl px-4 py-3 flex items-center justify-between"
            style={{ background: "rgba(30,215,96,0.08)", border: "1px solid rgba(30,215,96,0.25)" }}>
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5 items-end h-4">
                {[1, 0.55, 0.85, 0.4, 0.7, 0.9, 0.5].map((h, i) => (
                  <div key={i} className="w-0.5 rounded-full"
                    style={{
                      height: `${h * 16}px`,
                      background: "#1ED760",
                      animation: `waveform ${0.4 + i * 0.1}s ease-in-out infinite alternate`,
                    }} />
                ))}
              </div>
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "#1ED760" }}>
                Vocals Only
              </span>
            </div>
            <button onClick={handleStop}
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <Square className="w-2.5 h-2.5" fill="currentColor" />
              Stop
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
