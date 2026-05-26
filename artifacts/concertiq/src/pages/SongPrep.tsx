import { useEffect } from "react";
import { useLocation, useParams, Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { useGetLyrics, getGetLyricsQueryKey } from "@workspace/api-client-react";
import { LyricStage } from "@/components/LyricStage";
import { AudioBriefing } from "@/components/AudioBriefing";
import { StemPlayer } from "@/components/StemPlayer";
import { PartnerBadge } from "@/components/PartnerBadge";

export default function SongPrep() {
  const { trackId } = useParams();
  const { searchResult } = useSearchContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!searchResult) {
      setLocation("/");
    }
  }, [searchResult, setLocation]);

  if (!searchResult || !trackId) return null;

  const songIndex = searchResult.setlist.findIndex(s => s.trackId === trackId);
  const song = searchResult.setlist[songIndex];
  const nextSong = searchResult.setlist[songIndex + 1]?.title;

  if (!song) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <p className="mb-4 font-mono text-muted-foreground uppercase">Track not found</p>
          <Link href="/results" className="text-primary hover:underline font-mono">Return to Results</Link>
        </div>
      </div>
    );
  }

  // Use generated query hook for lyrics
  const { data: lyricsData, isLoading: isLoadingLyrics } = useGetLyrics(trackId, { 
    query: { 
      enabled: !!trackId, 
      queryKey: getGetLyricsQueryKey(trackId) 
    } 
  });

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="border-b border-border bg-card/50 sticky top-0 z-50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/results" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-sm uppercase">
            <ArrowLeft className="w-4 h-4" /> Back to Setlist
          </Link>
          <div className="font-display text-xl text-primary tracking-wider">
            Track #{songIndex + 1}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-10">
          <h1 className="text-5xl md:text-7xl font-display mb-3">{song.title}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-muted-foreground uppercase tracking-widest text-sm">
              {searchResult.artist.name}
            </span>
            <span className="text-muted-foreground">•</span>
            {song.mood && (
              <span className="px-2 py-1 rounded bg-secondary text-xs font-mono uppercase text-muted-foreground border border-border">
                {song.mood}
              </span>
            )}
            <span className="text-muted-foreground">•</span>
            <span className="font-mono text-sm text-primary">ENERGY: {song.energy}/100</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Stage: Lyrics */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex justify-between items-end">
              <h2 className="font-display text-2xl">Stage Monitor</h2>
              <PartnerBadge partner="Musixmatch" />
            </div>
            
            {isLoadingLyrics ? (
              <div className="bg-card border border-border rounded-lg h-[400px] flex items-center justify-center">
                <span className="font-mono text-muted-foreground animate-pulse uppercase tracking-widest text-sm">Syncing Lyrics...</span>
              </div>
            ) : (
              <LyricStage lines={lyricsData?.lines || []} />
            )}
          </div>

          {/* Side Panel: Tools */}
          <div className="lg:col-span-4 space-y-8">
            <div className="space-y-6">
              <h2 className="font-display text-2xl pb-2 border-b border-border">Briefing Room</h2>
              
              <AudioBriefing 
                songTitle={song.title}
                artist={searchResult.artist.name}
                mood={song.mood}
                energy={song.energy}
                nextSong={nextSong}
              />

              {song.trackId && ( // Simplified assumption: trackId works as previewUrl for mockup, or we pass null if disabled. API should handle. Let's pass trackId.
                <StemPlayer previewUrl={song.trackId} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
