import { useState, useRef } from "react";
import { Music, Play, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerBadge } from "./PartnerBadge";
import { useGetStem } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface StemPlayerProps {
  previewUrl?: string | null;
}

export function StemPlayer({ previewUrl }: StemPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [vocalUrl, setVocalUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const { toast } = useToast();
  
  const getStem = useGetStem();

  if (!previewUrl) return null;

  const handlePractice = () => {
    if (vocalUrl) {
      if (audioRef.current) {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    getStem.mutate(
      { data: { trackPreviewUrl: previewUrl } },
      {
        onSuccess: (res) => {
          if (res.vocalUrl) {
            setVocalUrl(res.vocalUrl);
            setTimeout(() => {
              if (audioRef.current) {
                audioRef.current.play();
                setIsPlaying(true);
              }
            }, 100);
          } else {
            toast({
              title: "Stems Unavailable",
              description: "Could not separate vocals for this track.",
              variant: "destructive"
            });
          }
        },
        onError: () => {
          toast({
            title: "Stems Failed",
            description: "Error processing the track.",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 relative overflow-hidden group">
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="font-display text-xl flex items-center gap-2">
            <Music className="w-5 h-5 text-primary" />
            Vocal Isolation
          </h3>
          <p className="text-sm text-muted-foreground mt-1">Extract vocals for isolated practice</p>
        </div>
        
        <PartnerBadge partner="LALAL" />
      </div>

      {vocalUrl && (
        <audio 
          ref={audioRef} 
          src={vocalUrl}
          onEnded={() => setIsPlaying(false)} 
          className="hidden" 
        />
      )}

      {!isPlaying ? (
        <Button 
          onClick={handlePractice} 
          className="w-full sm:w-auto"
          disabled={getStem.isPending}
        >
          {getStem.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Isolating Vocals...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Practice Vocals
            </>
          )}
        </Button>
      ) : (
        <div className="bg-primary/10 border border-primary/20 rounded p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-primary">
            <div className="flex gap-1 items-center h-4">
              <div className="w-1 bg-primary h-full animate-pulse" />
              <div className="w-1 bg-primary h-1/2 animate-pulse" style={{ animationDelay: '0.2s' }}/>
              <div className="w-1 bg-primary h-3/4 animate-pulse" style={{ animationDelay: '0.4s' }}/>
            </div>
            <span className="font-mono text-sm uppercase">Playing Isolated Vocals...</span>
          </div>
          <Button size="sm" variant="destructive" onClick={handleStop}>
            <Square className="w-3 h-3 mr-2" fill="currentColor" />
            Stop
          </Button>
        </div>
      )}
    </div>
  );
}
