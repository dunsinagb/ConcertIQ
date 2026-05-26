const BASE = "https://www.jambase.com/jb-api/v1";
const KEY = process.env.JAMBASE_API_KEY;

export async function searchArtist(name: string) {
  if (!KEY) return null;
  try {
    const res = await fetch(`${BASE}/artists?artistName=${encodeURIComponent(name)}&apikey=${KEY}`);
    const data = await res.json() as any;
    return data?.artists?.[0] || null;
  } catch {
    return null;
  }
}

export async function getUpcomingShows(artistId: string) {
  if (!KEY) return [];
  try {
    const res = await fetch(`${BASE}/events?artistId=${artistId}&eventType=concert&isCanceled=false&apikey=${KEY}`);
    const data = await res.json() as any;
    return data?.events?.slice(0, 5).map((e: any) => ({
      date: e.startDate,
      venue: e.location?.name || null,
      city: e.location?.address?.addressLocality || null,
    })) || [];
  } catch {
    return [];
  }
}

export async function getRecentSetlists(artistId: string, limit = 15) {
  if (!KEY) return [];
  try {
    const res = await fetch(`${BASE}/setlists?artistId=${artistId}&limit=${limit}&apikey=${KEY}`);
    const data = await res.json() as any;
    return data?.setlists?.map((s: any) =>
      s.sets?.flatMap((set: any) => set.songs?.map((sg: any) => sg.name) || []) || []
    ) || [];
  } catch {
    return [];
  }
}

export function predictSetlist(
  recentSetlists: string[][],
  topTracks: any[],
  maxSongs = 8
) {
  const freq: Record<string, number> = {};
  recentSetlists.forEach(setlist => {
    setlist.forEach(song => { freq[song] = (freq[song] || 0) + 1; });
  });
  const total = recentSetlists.length || 1;

  const predicted = Object.entries(freq)
    .map(([title, count]) => ({ title, probability: Math.round((count / total) * 100) }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, maxSongs);

  const predictedTitles = new Set(predicted.map(p => p.title.toLowerCase()));
  topTracks.forEach((t: any) => {
    if (predicted.length >= maxSongs) return;
    const name = t.track_name || t.name;
    if (name && !predictedTitles.has(name.toLowerCase())) {
      predicted.push({ title: name, probability: 45 });
      predictedTitles.add(name.toLowerCase());
    }
  });

  return predicted;
}
