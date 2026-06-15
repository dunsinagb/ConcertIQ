import { Router, type IRouter } from "express";
import { getArtistTopTracks, suggestArtists } from "../services/musixmatch.js";
import { searchArtist, getRecentSetlists, predictSetlist } from "../services/jambase.js";
import { getUpcomingShows as getBandsintownShows } from "../services/bandsintown.js";
import { analyzeTrack } from "../services/cyanite.js";
import { getTrackStats } from "../services/songstats.js";
import { recordSearch } from "./session.js";

const router: IRouter = Router();

router.get("/suggest", async (req, res): Promise<void> => {
  const q = (req.query.q as string || "").trim();
  if (!q || q.length < 2) { res.json({ artists: [] }); return; }
  const artists = await suggestArtists(q, 7);
  res.json({ artists });
});

const MOODS = ["Euphoric", "Energetic", "Defiant", "Melancholic", "Dreamy", "Dark", "Haunting", "Uplifting", "Expressive"];

function getConsistentMockEnergy(title: string): number {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) & 0xffffffff;
  return 45 + (Math.abs(hash) % 50);
}

function getConsistentMockMood(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 17 + title.charCodeAt(i)) & 0xffffffff;
  return MOODS[Math.abs(hash) % MOODS.length];
}

function getConsistentMockStreams(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 13 + title.charCodeAt(i)) & 0xffffffff;
  const val = (Math.abs(hash) % 900) + 100;
  return Math.abs(hash) % 3 === 0 ? `${(val / 100).toFixed(1)}B` : `${val}M`;
}

router.post("/search", async (req, res): Promise<void> => {
  const { artist } = req.body;
  if (!artist || typeof artist !== "string" || artist.trim().length === 0) {
    res.status(400).json({ error: "Artist name is required" });
    return;
  }

  const artistName = artist.trim();
  const sessionId = (req.headers["x-session-id"] as string) || "anon";

  // Record search (stores artist name only — no API content)
  recordSearch(sessionId, artistName);

  const sources: string[] = [];

  // Step 1: Fetch artist data, top tracks, and Bandsintown shows in parallel
  const [jambaseArtist, topTracks, upcomingShows] = await Promise.all([
    searchArtist(artistName).catch(() => null),
    getArtistTopTracks(artistName, 10),
    getBandsintownShows(artistName, 10).catch(() => []),
  ]);

  if (topTracks.length > 0) sources.push("musixmatch");
  if (upcomingShows.length > 0) sources.push("bandsintown");

  // Step 2: Fetch historical setlists from JamBase (for setlist prediction only)
  let recentSetlists: string[][] = [];

  if (jambaseArtist?.identifier) {
    sources.push("jambase");
    recentSetlists = await getRecentSetlists(jambaseArtist.identifier, 15).catch(() => []);
  }

  // Step 3: Predict setlist
  const predicted = predictSetlist(recentSetlists, topTracks, 8);

  // Determine "Must Know" — top 3 by probability (or first 3 if no probability data)
  const sorted = [...predicted].sort((a, b) => (b.probability || 0) - (a.probability || 0));
  const mustKnowTitles = new Set(sorted.slice(0, 3).map(s => s.title.toLowerCase()));

  // Step 4: Enrich each song with Cyanite mood/energy + Songstats streams
  const enrichedSetlist = await Promise.allSettled(
    predicted.map(async (song, index) => {
      // Find matching track from topTracks for IDs
      const track = topTracks.find(
        (t: any) => (t.track_name || t.name || "").toLowerCase() === song.title.toLowerCase()
      ) || topTracks[index] || null;

      let energy = getConsistentMockEnergy(song.title);
      let mood = getConsistentMockMood(song.title);
      let streams = getConsistentMockStreams(song.title);

      // Try Cyanite if we have a spotify ID and API key
      const spotifyId = track?.track_spotify_id || null;
      if (spotifyId && process.env.CYANITE_API_KEY) {
        try {
          const analysis = await analyzeTrack(spotifyId);
          energy = analysis.energy;
          mood = analysis.mood;
          if (!sources.includes("cyanite")) sources.push("cyanite");
        } catch { /* use defaults */ }
      }

      // Try Songstats if we have an ISRC and API key
      const isrc = track?.track_isrc || null;
      if (isrc && process.env.SONGSTATS_API_KEY) {
        try {
          const stats = await getTrackStats(isrc);
          streams = stats.streams;
          if (!sources.includes("songstats")) sources.push("songstats");
        } catch { /* use defaults */ }
      }

      return {
        trackId: String(track?.track_id || `song_${index}`),
        title: song.title,
        probability: song.probability || null,
        energy,
        mood,
        streams,
        durationMs: track?.track_length ? track.track_length * 1000 : null,
        spotifyId,
        mustKnow: mustKnowTitles.has(song.title.toLowerCase()),
      };
    })
  );

  const setlist = enrichedSetlist
    .filter((r): r is PromiseFulfilledResult<any> => r.status === "fulfilled")
    .map(r => r.value);

  // Step 5: Build mood arc
  const moodArc = setlist.map((song, i) => ({
    position: i + 1,
    energy: song.energy,
    label: song.title,
    mood: song.mood,
  }));

  // Step 6: Build artist info
  const nextShow = upcomingShows[0] || null;
  const artistInfo = {
    name: jambaseArtist?.name || artistName,
    genre: jambaseArtist?.genre?.[0] || null,
    image: jambaseArtist?.image || jambaseArtist?.logo || null,
    nextShow: nextShow ? {
      date: nextShow.rawDate
        ? new Date(nextShow.rawDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        : nextShow.date ?? null,
      venue: nextShow.venue || null,
      city:  nextShow.city  || null,
    } : null,
  };

  res.json({
    artist: artistInfo,
    setlist,
    moodArc,
    upcomingShows,
    sources,
  });
});

export default router;
