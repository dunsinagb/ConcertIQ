import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft, Printer } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { Button } from "@/components/ui/button";

export default function CheatSheet() {
  const { searchResult } = useSearchContext();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!searchResult) {
      setLocation("/");
    }
  }, [searchResult, setLocation]);

  if (!searchResult) return null;

  const { artist, setlist } = searchResult;

  const getTip = (energy: number) => {
    if (energy > 80) return "Loudest moment — be ready";
    if (energy > 60) return "Stay high energy";
    return "Breathe — emotional peak";
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background text-black dark:text-foreground">
      {/* Non-print controls */}
      <div className="no-print bg-secondary/50 border-b border-border p-4">
        <div className="container mx-auto max-w-3xl flex justify-between items-center">
          <Link href="/results" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 font-mono text-sm uppercase">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <Button onClick={() => window.print()} className="font-mono uppercase tracking-wider">
            <Printer className="w-4 h-4 mr-2" /> Print Sheet
          </Button>
        </div>
      </div>

      {/* Printable Sheet */}
      <main className="container mx-auto max-w-3xl p-8 bg-white text-black min-h-[1056px]">
        {/* Print Header */}
        <div className="border-b-4 border-black pb-6 mb-8 flex justify-between items-end">
          <div>
            <div className="font-mono text-sm tracking-widest uppercase mb-1 font-bold text-gray-500">
              ConcertIQ Briefing
            </div>
            <h1 className="font-display text-6xl m-0 leading-none">{artist.name}</h1>
          </div>
          
          <div className="text-right font-mono text-sm">
            {artist.nextShow ? (
              <>
                <div className="font-bold">{artist.nextShow.date}</div>
                <div>{artist.nextShow.venue}</div>
                <div>{artist.nextShow.city}</div>
              </>
            ) : (
              <div className="text-gray-500 italic">No upcoming dates</div>
            )}
          </div>
        </div>

        {/* Setlist Table */}
        <table className="w-full text-left font-sans border-collapse">
          <thead>
            <tr className="border-b-2 border-black font-mono text-xs uppercase tracking-wider">
              <th className="py-3 px-2 w-12">#</th>
              <th className="py-3 px-2">Track</th>
              <th className="py-3 px-2 w-24">Mood</th>
              <th className="py-3 px-2 w-24">Energy</th>
              <th className="py-3 px-2">Crowd Tip</th>
            </tr>
          </thead>
          <tbody>
            {setlist.map((song, i) => (
              <tr key={i} className="border-b border-gray-200">
                <td className="py-4 px-2 font-mono text-sm text-gray-500">{i + 1}</td>
                <td className="py-4 px-2 font-bold text-lg">{song.title}</td>
                <td className="py-4 px-2 font-mono text-xs uppercase">{song.mood || "N/A"}</td>
                <td className="py-4 px-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm">{song.energy}</span>
                    <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-black" style={{ width: `${song.energy}%` }} />
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2 text-sm italic text-gray-600">
                  {getTip(song.energy)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div className="mt-12 pt-4 border-t border-gray-300 font-mono text-xs text-gray-400 text-center uppercase">
          Generated securely by ConcertIQ Intelligence
        </div>
      </main>
    </div>
  );
}
