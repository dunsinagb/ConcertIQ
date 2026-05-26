import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PartnerBadge } from "@/components/PartnerBadge";
import { LoadingSequence } from "@/components/LoadingSequence";
import { useSearchArtist } from "@workspace/api-client-react";
import { useSearchContext } from "@/context/SearchContext";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [artist, setArtist] = useState("");
  const [, setLocation] = useLocation();
  const { setSearchResult } = useSearchContext();
  const searchArtist = useSearchArtist();
  const { toast } = useToast();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artist.trim()) return;

    searchArtist.mutate(
      { data: { artist: artist.trim() } },
      {
        onSuccess: (data) => {
          setSearchResult(data);
          // Wait a tiny bit for the loading animation to finish its last step visually
          setTimeout(() => {
            setLocation("/results");
          }, 500);
        },
        onError: () => {
          toast({
            title: "Search Failed",
            description: "Could not find artist or predict setlist.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="z-10 w-full max-w-2xl text-center space-y-8">
        <div>
          <h1 className="text-7xl md:text-8xl font-display text-white tracking-wider uppercase drop-shadow-[0_0_15px_rgba(245,166,35,0.3)]">
            Concert<span className="text-primary">IQ</span>
          </h1>
          <p className="text-muted-foreground font-mono mt-2 tracking-widest uppercase text-sm">
            The Backstage Pass You Never Had
          </p>
        </div>

        {!searchArtist.isPending ? (
          <form onSubmit={handleSearch} className="space-y-8">
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-6 h-6" />
              <Input 
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Enter an artist..." 
                className="h-16 pl-14 text-xl bg-card/50 border-primary/30 focus-visible:ring-primary focus-visible:border-primary rounded-xl font-display tracking-wide placeholder:font-sans placeholder:tracking-normal shadow-[0_0_30px_-10px_rgba(245,166,35,0.2)]"
              />
              <Button 
                type="submit" 
                size="lg"
                className="absolute right-2 top-2 bottom-2 h-auto text-lg font-display tracking-wider rounded-lg px-8"
              >
                PREP
              </Button>
            </div>

            <div className="max-w-xl mx-auto">
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-3">Try an artist</p>
              <div className="flex flex-wrap justify-center gap-2">
                {["Taylor Swift", "Billie Eilish", "The Weeknd", "Kendrick Lamar", "Coldplay", "Arctic Monkeys", "Olivia Rodrigo", "Harry Styles", "Bad Bunny", "Radiohead"].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setArtist(name)}
                    className="px-3 py-1.5 rounded-full text-sm font-sans bg-card/60 border border-white/10 text-muted-foreground hover:text-white hover:border-primary/50 hover:bg-primary/10 transition-all duration-150"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-12">
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-4">Powered by Musicathon Intelligence</p>
              <div className="flex flex-wrap justify-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
                <PartnerBadge partner="Musixmatch" />
                <PartnerBadge partner="JamBase" />
                <PartnerBadge partner="Cyanite" />
                <PartnerBadge partner="Songstats" />
                <PartnerBadge partner="ElevenLabs" />
                <PartnerBadge partner="LALAL" />
              </div>
            </div>
          </form>
        ) : (
          <LoadingSequence />
        )}
      </div>
    </div>
  );
}
