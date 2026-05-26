const BASE = "https://api.musixmatch.com/ws/1.1";
const KEY = process.env.MUSIXMATCH_API_KEY;

export async function searchTrack(artist: string, title: string) {
  if (!KEY) return null;
  try {
    const url = `${BASE}/track.search?q_artist=${encodeURIComponent(artist)}&q_track=${encodeURIComponent(title)}&page_size=1&s_track_rating=desc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    return data?.message?.body?.track_list?.[0]?.track || null;
  } catch {
    return null;
  }
}

export async function getArtistTopTracks(artistName: string, limit = 10) {
  if (!KEY) {
    // Return mock data for demo
    return generateMockTracks(artistName, limit);
  }
  try {
    const url = `${BASE}/track.search?q_artist=${encodeURIComponent(artistName)}&page_size=${limit}&s_track_rating=desc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    const tracks = data?.message?.body?.track_list?.map((t: any) => t.track) || [];
    if (tracks.length === 0) return generateMockTracks(artistName, limit);
    return tracks;
  } catch {
    return generateMockTracks(artistName, limit);
  }
}

export async function getSyncedLyrics(trackId: string) {
  if (!KEY) return [];
  try {
    const url = `${BASE}/track.subtitle.get?track_id=${trackId}&subtitle_format=lrc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    const raw = data?.message?.body?.subtitle?.subtitle_body;
    if (!raw) return [];
    return raw.split("\n").map((line: string) => {
      const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
      if (!match) return null;
      const ms = (parseInt(match[1]) * 60 + parseFloat(match[2])) * 1000;
      return { milliseconds: Math.round(ms), text: match[3].trim() };
    }).filter(Boolean);
  } catch {
    return [];
  }
}

export async function getTrackSnippet(trackId: string) {
  if (!KEY) return "";
  try {
    const url = `${BASE}/track.snippet.get?track_id=${trackId}&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    return data?.message?.body?.snippet?.snippet_body || "";
  } catch {
    return "";
  }
}

function generateMockTracks(artistName: string, count: number) {
  const mockSongs = [
    "Midnight Anthem", "Electric Fire", "Golden Hour", "Fade Away",
    "Beautiful Chaos", "Storm Before the Calm", "Lost in the Light",
    "Neon Dreams", "Falling Stars", "Wild Heart"
  ];
  return mockSongs.slice(0, count).map((name, i) => ({
    track_id: `mock_${i + 1}`,
    track_name: name,
    artist_name: artistName,
    track_rating: 90 - i * 5,
  }));
}
