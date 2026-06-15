const BASE = "https://api.data.jambase.com/v3";
const KEY  = process.env.JAMBASE_API_KEY;

function authHeaders() {
  return {
    "Authorization": `Bearer ${KEY}`,
    "Accept": "application/json",
    "User-Agent": "ConcertIQ/1.0",
  };
}

export interface JambaseArtist {
  identifier: string;
  name: string;
  numUpcomingEvents: number;
}

export async function searchArtist(name: string): Promise<JambaseArtist | null> {
  if (!KEY) return null;
  try {
    const res  = await fetch(`${BASE}/artists?artistName=${encodeURIComponent(name)}`, { headers: authHeaders() });
    const data = await res.json() as any;
    // Prefer exact name match to avoid returning tribute acts
    const exact = data?.artists?.find(
      (a: any) => a.name?.toLowerCase() === name.toLowerCase()
    );
    const artist = exact ?? data?.artists?.[0] ?? null;
    if (!artist) return null;
    return {
      identifier: artist.identifier,
      name: artist.name,
      numUpcomingEvents: artist["x-numUpcomingEvents"] ?? 0,
    };
  } catch {
    return null;
  }
}

export async function getUpcomingShows(artistIdentifier: string, artistName: string) {
  if (!KEY) return [];
  try {
    const res  = await fetch(
      `${BASE}/events?artistName=${encodeURIComponent(artistName)}&perPage=40`,
      { headers: authHeaders() }
    );
    const data = await res.json() as any;
    const events: any[] = data?.events ?? [];

    // Filter to events where this exact artist identifier is a performer
    // (prevents tribute bands from appearing when the real artist has no shows)
    const matching = events.filter((e: any) =>
      e.performer?.some((p: any) => p.identifier === artistIdentifier)
    );

    return matching.slice(0, 8).map((e: any) => {
      const rawDate: string | null = e.startDate || null;
      return {
        rawDate,
        date: rawDate
          ? new Date(rawDate).toLocaleDateString("en-US", {
              weekday: "short", month: "short", day: "numeric", year: "numeric",
            })
          : null,
        venue:     e.location?.name ?? null,
        city:      e.location?.address?.addressLocality ?? null,
        country:   e.location?.address?.addressCountry?.name ?? null,
        ticketUrl: e.offers?.[0]?.url ?? e.url ?? null,
      };
    });
  } catch {
    return [];
  }
}

// v3 has no /setlists endpoint — setlist prediction falls back to Songstats/Musixmatch top tracks
export async function getRecentSetlists(_artistId: string, _limit = 15): Promise<string[][]> {
  return [];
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
